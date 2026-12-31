#!/usr/bin/env node
// Audits Useful AI Lab repositories against docs/lab-rules.md (rules 3–38).
// Usage: node tools/audit-repos.js [--repo <name>] [--dir <folder>] [--local] [--new <dir>[,<dir>...]]
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const OWNER = "dcreey";
const SITE_REPO = "useful-ai-lab";
const arg = (name) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : null; };
const ONLY = arg("--repo");
const DIR = arg("--dir") || path.join(os.tmpdir(), "lab-audit");
const LOCAL = process.argv.includes("--local");
const NEW = arg("--new");
const git = (dir, a) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

function localClone(repo) {
  const parent = path.dirname(ROOT), found = [];
  for (const d of fs.readdirSync(parent)) {
    try {
      const url = git(path.join(parent, d), ["remote", "get-url", "origin"]).replace(/\.git$/, "");
      if (url.endsWith(`/${OWNER}/${repo}`) || url.endsWith(`:${OWNER}/${repo}`)) found.push(d);
    } catch {}
  }
  found.sort((a, b) => (b === repo) - (a === repo) || a.length - b.length);
  return found.length ? path.join(parent, found[0]) : null;
}

let cachedProjects;
function projects() {
  if (!cachedProjects) {
    const ctx = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, "projects.js"), "utf8"), ctx);
    cachedProjects = ctx.window.PROJECTS;
  }
  return cachedProjects;
}

function repoList() {
  if (NEW) return NEW.split(",").map((f) => { const p = path.resolve(f.replace(/^~(?=\/)/, os.homedir())), n = path.basename(p); return { repo: n, slug: n, name: `${n} (not published)`, path: p }; });
  const list = [{ repo: SITE_REPO, slug: null, name: "Useful AI Lab (site)" }];
  for (const p of projects()) {
    for (const l of p.links || []) {
      const m = /^https:\/\/github\.com\/dcreey\/([^/#?]+)\/?$/.exec(l.url || l.href || "");
      if (m && !list.some((r) => r.repo === m[1])) list.push({ repo: m[1], slug: p.slug, name: p.name });
    }
  }
  return ONLY ? list.filter((r) => r.repo === ONLY) : list;
}

const BLOCK = /<!-- lab-rules:start -->[\s\S]*?<!-- lab-rules:end -->/.exec(fs.readFileSync(path.join(ROOT, "docs/lab-rules.md"), "utf8"))[0];

async function gh(url) {
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "useful-ai-lab-audit" };
  if (process.env.GH_TOKEN) headers.Authorization = `Bearer ${process.env.GH_TOKEN}`;
  const r = await fetch(url.startsWith("http") ? url : `https://api.github.com${url}`, { headers });
  if (!r.ok) throw new Error(`GitHub ${r.status} for ${url}`);
  return r.json();
}

const latestCache = {};
const latest = (kind, name) => (latestCache[`${kind}:${name}`] ??= (async () => {
  try {
    if (kind === "pypi") return (await (await fetch(`https://pypi.org/pypi/${name}/json`)).json()).info.version;
    if (kind === "gh") return (await gh(`/repos/${name}/releases/latest`)).tag_name.replace(/^v/, "");
  } catch { return null; }
})());

let sharedTag;
function sharedLatest() {
  const ver = (s) => s.slice(1).split(".").map(Number);
  return (sharedTag ??= gh(`/repos/${OWNER}/${SITE_REPO}/tags?per_page=100`).then((tags) => {
    const v = tags.filter((t) => /^v\d+\.\d+\.\d+$/.test(t.name))
      .sort((a, b) => ver(b.name).reduce((d, n, i) => d || n - ver(a.name)[i], 0));
    return v.length ? { name: v[0].name, sha: v[0].commit.sha } : null;
  }).catch(() => null));
}

function triggersOf(src) {
  const inline = /^on:\s*\[([^\]]*)\]/m.exec(src) || /^on:\s*([a-z_]+)\s*(#.*)?$/m.exec(src);
  if (inline) return Object.fromEntries(inline[1].split(",").map((t) => [t.trim().replace(/['"]/g, ""), ""]).filter((t) => t[0]));
  const on = (/^on:\s*\n((?:[ \t]+.*\n|\s*\n)*)/m.exec(src) || [, ""])[1];
  const out = {};
  for (const m of on.matchAll(/^  ([a-z_]+):(.*)\n((?:(?:    .*)?\n)*)/gm)) out[m[1]] = m[2] + "\n" + m[3];
  return out;
}
const runsOnPush = (t) => "pull_request" in t || ("push" in t && (!/branches/.test(t.push) || /\bmain\b|['"]\*\*?['"]/.test(t.push)) && !/^\s*tags/m.test(t.push));
function jobsOf(f, src) {
  const i = src.search(/^jobs:/m);
  return i < 0 ? [] : [...src.slice(i).matchAll(/^ {4}name:\s*['"]?([^'"#\n]+?)['"]?\s*(#.*)?$/gm)].map((m) => ({ file: f, name: m[1].trim(), triggers: triggersOf(src) }));
}
const isJob = (name, want) => name === want || name.startsWith(`${want} (`) || name.startsWith(`${want} / `) || name.endsWith(` / ${want}`) || name.includes(` / ${want} (`);

const DATED = {
  "useful-ai-lab": () => projects().map((p) => ({ id: p.slug, date: p.updated })),
  "benefits-finder": (all) => all(/^data\/programs\/.*\.json$/).flatMap((d) => d.programs).map((p) => ({ id: p.id, date: p.last_checked })),
  "claim-structure-lab": (all) => all(/^data\/claims\/.*\.json$/).map((c) => ({ id: c.id || c.slug, date: c.last_checked })),
  "credit-card-archive": (all) => all(/^data\/cards\.json$/).flatMap((d) => d.cards).map((c) => ({ id: c.id || c.name, date: c.checked })),
  "power-plan-check": (all) => {
    const one = (f) => all(new RegExp(`^data/${f}\\.json$`))[0] || {};
    const list = (o) => Object.entries(o || {}).map(([id, e]) => ({ id, date: e.checked }));
    return [
      ...["texas-plans", "oh-offers", "ma-offers", "dc-offers", "ri-offers", "il-ptc-history"].map((f) => ({ id: f, date: one(f).updated })),
      ...Object.entries(one("texas-plans").tdu || {}).map(([id, e]) => ({ id, date: e.updated })),
      ...Object.values(one("default-rates").states || {}).flatMap((s) => s.utilities || []).filter((u) => (u.periods || []).length)
        .map((u) => ({ id: u.id || u.name, date: u.updated || u.checked })),
      ...list(one("delivery-rates").companies), ...list(one("state-averages").states),
      ...(one("il-enforcement").actions || []).map((e) => ({ id: e.id || e.name || "il-enforcement", date: e.checked })),
      ...Object.entries(one("options").states || {}).flatMap(([st, es]) => es.map((e) => ({ id: `${st}: ${e.id || e.name}`, date: e.checked }))),
    ];
  },
  "drug-price-check": (all) => all(/^site\/data\/meta\.json$/).flatMap((m) => [
    { id: "nadac", date: m.sources.nadac.asOf }, { id: "partd", date: String(m.sources.partd.period || "").slice(0, 10) }]),
  "bank-security-index": (all) => all(/^data\/passive-scans\.json$/).flatMap((d) => Object.entries(d.domains)).map(([id, e]) => ({ id, date: e.scannedDate })),
};
const DATE_TEST = "every entry shows its date";

// null is allowed (explicitly "Not checked yet"); otherwise require a real YYYY-MM-DD date not in the future.
function undated(entries, now = Date.now()) {
  return entries.filter(({ date }) => {
    if (date === null) return false;
    if (!/^\d{4}-\d\d-\d\d$/.test(date || "")) return true;
    const ms = Date.parse(date);
    return !(ms <= now + 864e5) || new Date(ms).toISOString().slice(0, 10) !== date;
  });
}

function blockAfter(lines, i) {
  const ind = lines[i].search(/\S/), out = [];
  for (let j = i + 1; j < lines.length && (lines[j].trim() === "" || lines[j].search(/\S/) > ind); j++) out.push(lines[j]);
  return out;
}

function checkRepoMeta({ r, files, has, read, fail }) {
  const readme = has("README.md") ? read("README.md") : "", license = has("LICENSE") ? read("LICENSE") : "";
  if (!license) fail(3, "no LICENSE");
  else if (!/^MIT License/.test(license)) {
    if (!/GNU (AFFERO )?GENERAL PUBLIC LICENSE\s+Version 3/.test(license)) fail(3, "LICENSE is not MIT (or GPL-3.0/AGPL-3.0 under rule 3's exception)");
    else if (!/\b(A?GPL)(-3\.0|v3)?\b/.test(readme)) fail(3, "copyleft LICENSE, but the README doesn't say which license and why");
  }
  if (!readme) fail(4, "no README.md");
  else {
    if (r.slug && !readme.includes(`usefulailab.org/projects/${r.slug}`)) fail(4, `README doesn't link to https://usefulailab.org/projects/${r.slug}`);
    if (!/\b(free|cost|costs)\b/i.test(readme)) fail(4, "README doesn't say what it costs");
  }
  const gi = has(".gitignore") ? read(".gitignore").split("\n").map((l) => l.trim()) : [];
  if (!gi.some((l) => /^\/?\.env(\*|\.\*)?$/.test(l))) fail(6, ".gitignore doesn't cover .env");
  if (files.some((f) => f.endsWith(".tf"))) {
    if (!gi.some((l) => /tfstate/.test(l))) fail(6, ".gitignore doesn't cover *.tfstate");
    if (!gi.some((l) => /^\/?(\*\*\/)?\.terraform\/?$/.test(l))) fail(6, ".gitignore doesn't cover .terraform/");
  }
  for (const f of files) if (/\.(md|txt)$/.test(f) && /<!-- *rtk-instructions/.test(read(f))) fail(7, `${f} has an rtk-instructions block (the owner's private tooling)`);
  const agentFiles = ["CLAUDE.md", "AGENTS.md"].filter(has);
  if (!agentFiles.length) fail(19, "no CLAUDE.md or AGENTS.md");
  else if (!agentFiles.some((f) => read(f).includes(BLOCK))) fail(19, `${agentFiles.join(" / ")} lacks the lab-rules block from docs/lab-rules.md (or it's out of date)`);
}

async function checkWorkflowFiles({ r, files, wfs, has, read, fail, warn }) {
  if (!has(".github/workflows/security.yml")) fail(8, "no .github/workflows/security.yml");
  else if (r.repo !== SITE_REPO) {
    const m = /dcreey\/useful-ai-lab\/\.github\/workflows\/lab-security\.yml@([0-9a-f]{40})/.exec(read(".github/workflows/security.yml"));
    if (!m) fail(8, "security.yml doesn't call the shared dcreey/useful-ai-lab/.github/workflows/lab-security.yml");
    else {
      const tag = await sharedLatest();
      if (tag && tag.sha !== m[1]) warn(8, `security.yml pins the shared checks at ${m[1].slice(0, 7)}; the newest is ${tag.name} (${tag.sha.slice(0, 7)}): merge Dependabot's update`);
    }
  }
  if (!wfs.some((f) => !f.endsWith("/security.yml"))) fail(9, "no CI workflow besides security.yml");
  const dep = has(".github/dependabot.yml") ? read(".github/dependabot.yml") : "";
  if (!dep) fail(10, "no .github/dependabot.yml");
  else {
    const ecos = [[/(^|\/)uv\.lock$/, "uv"], [/(^|\/)package-lock\.json$/, "npm"], [/(^|\/)requirements[^/]*\.txt$/, "pip"], [/\.tf$/, "terraform"]];
    const want = new Set(["github-actions"]);
    for (const f of files) for (const [re, eco] of ecos) if (re.test(f) && !f.includes("node_modules/")) want.add(eco);
    for (const e of want) if (!new RegExp(`package-ecosystem:\\s*['"]?${e}['"]?`).test(dep)) fail(10, `dependabot.yml doesn't cover ${e}`);
  }
  for (const f of files) {
    if (/(^|\/)pyproject\.toml$/.test(f) && /^\s*dependencies\s*=\s*\[\s*"/m.test(read(f))) {
      const d = path.dirname(f) === "." ? "" : path.dirname(f) + "/";
      if (!has(d + "uv.lock") && !has(d + "requirements.txt")) fail(13, `${f} has dependencies but no uv.lock or requirements.txt`);
    }
    if (/(^|\/)package\.json$/.test(f) && /"(dev)?[dD]ependencies"\s*:\s*\{\s*"/.test(read(f)) && !has(f.replace(/package\.json$/, "package-lock.json"))) fail(13, `${f} has dependencies but no package-lock.json`);
    if (/(^|\/)Package\.swift$/.test(f) && /\.package\(/.test(read(f)) && !has(f.replace(/Package\.swift$/, "Package.resolved"))) fail(13, `${f} has dependencies but no Package.resolved`);
    if (/(^|\/)requirements[^/]*\.txt$/.test(f)) {
      read(f).split("\n").forEach((l, i) => {
        const t = l.replace(/#.*/, "").trim();
        if (t && !t.startsWith("-") && !/==/.test(t)) fail(13, `${f}:${i + 1} isn't pinned with ==: ${t}`);
      });
    }
  }
  const pins = [];
  for (const f of wfs) {
    const text = read(f), lines = text.split("\n");
    if (!/^permissions:/m.test(text)) fail(15, `${f} has no top-level permissions:`);
    lines.forEach((l, i) => {
      const at = `${f}:${i + 1}`;
      const u = /^\s*-?\s*uses:\s*['"]?([^'"\s#]+)['"]?\s*(#.*)?$/.exec(l);
      if (u && !u[1].startsWith("./")) {
        if (u[1].startsWith("docker://")) { if (!/@sha256:[0-9a-f]{64}/.test(u[1])) fail(12, `${at} container not pinned by digest: ${u[1]}`); }
        else if (!/@[0-9a-f]{40}$/.test(u[1])) fail(12, `${at} action not pinned to a commit SHA: ${u[1]}`);
        else if (!/#\s*v?\d/.test(u[2] || "")) fail(12, `${at} pinned action has no version comment: ${u[1]}`);
        if (/^actions\/checkout@/.test(u[1]) && !/ignore\[artipacked\]/.test(l) && !blockAfter(lines, i).some((x) => /persist-credentials:\s*false/.test(x))) fail(16, `${at} checkout without persist-credentials: false`);
        if (/^astral-sh\/setup-uv@/.test(u[1])) {
          const vm = blockAfter(lines, i).map((x) => /^\s*version:\s*['"]?([\d.]+)/.exec(x)).find(Boolean);
          if (!vm) fail(14, `${at} setup-uv has no version:`); else pins.push({ at, kind: "gh", name: "astral-sh/uv", ver: vm[1] });
        }
      }
      const c = /^\s*(container|image):\s*['"]?([^'"\s#]+)/.exec(l);
      if (c && !/@sha256:[0-9a-f]{64}/.test(c[2])) fail(12, `${at} container not pinned by digest: ${c[2]}`);
      const sl = /ghcr\.io\/realm\/swiftlint:([\d.]+)/.exec(l);
      if (sl) pins.push({ at, kind: "gh", name: "realm/SwiftLint", ver: sl[1] });
      const cmd = l.replace(/^\s*(-\s*)?(run:)?\s*['"]?/, "");
      for (const m of cmd.matchAll(/\bpip3? install ([^&|;'"]+)/g)) {
        const toks = m[1].trim().split(/\s+/);
        if (toks.includes("-c")) continue;
        for (let k = 0; k < toks.length; k++) {
          const t = toks[k];
          if (["-r", "-e", "-p", "--python"].includes(t)) { k++; continue; }
          if (t.startsWith("-") || t === "." || t.startsWith(".[")) continue;
          if (!/==/.test(t)) fail(14, `${at} pip installs ${t} without ==`);
          else pins.push({ at, kind: "pypi", name: t.split("==")[0], ver: t.split("==")[1] });
        }
      }
      for (const m of cmd.matchAll(/\b(?:uvx|pipx run)\s+(?:-q\s+|--from\s+)?([^\s'"]+)/g)) {
        const pm = /^([A-Za-z0-9_.-]+)(?:==|@)([\d.]+)$/.exec(m[1]);
        if (!pm) fail(14, `${at} runs ${m[1]} without a pinned version`); else pins.push({ at, kind: "pypi", name: pm[1], ver: pm[2] });
      }
      if (/\bnpm (i|install)\b/.test(cmd)) fail(14, `${at} uses npm install (use npm ci, which follows package-lock.json)`);
      const dl = /https:\/\/github\.com\/([^/]+\/[^/]+)\/releases\/download\/v?([^/]+)\//.exec(l);
      if (dl) {
        const ver = dl[2].startsWith("$") ? ((/XCODEGEN_VERSION:\s*'([\d.]+)'/.exec(text) || [])[1] || null) : dl[2];
        if (ver) pins.push({ at, kind: "gh", name: dl[1], ver });
        if (!lines.slice(i, i + 4).some((x) => /sha(256|512)sum -c|shasum -a (256|512) -c/.test(x))) fail(14, `${at} downloads ${dl[1]} without checking its checksum`);
      }
      const tf = /terraform_version:\s*['"]?([\d.]+)/.exec(l);
      if (tf) pins.push({ at, kind: "gh", name: "hashicorp/terraform", ver: tf[1] });
    });
  }
  for (const p of pins) {
    const l = await latest(p.kind, p.name);
    if (l && l !== p.ver && !l.includes("-")) warn(14, `${p.at} pins ${p.name} ${p.ver}; ${l} is out`);
  }
}

function checkDates({ r, files, read, fail, warn }) {
  if (r.repo !== SITE_REPO && !projects().some((p) => p.slug === r.slug && p.live)) return;
  if (DATED[r.repo]) {
    const entries = DATED[r.repo]((re) => files.filter((f) => re.test(f)).map((f) => JSON.parse(read(f))));
    const none = undated(entries);
    if (!entries.length) fail(38, "found no entries to check: DATED in tools/audit-repos.js no longer matches the data");
    else if (none.length) fail(38, `${none.length} of ${entries.length} entries have no valid date: ${none.slice(0, 5).map((e) => e.id).join(", ")}`);
    const unchecked = entries.filter((e) => e.date === null).length;
    if (unchecked) warn(38, `${unchecked} of ${entries.length} entries say "Not checked yet"`);
  }
  const tests = files.filter((f) => /(^|[/_.-])tests?([/_.-]|$)|smoke|e2e/i.test(f) && /\.(m?js|ts|py)$/.test(f));
  if (!tests.some((f) => read(f).includes(DATE_TEST))) fail(38, `no test named "${DATE_TEST}"`);
}

function checkTestJobs({ wfs, has, read, fail, warn }) {
  const jobs = wfs.flatMap((f) => jobsOf(f, read(f))), site = has("wrangler.jsonc");
  const find = (want) => jobs.find((j) => isJob(j.name, want));
  const unit = find("Unit tests"), smoke = find("Smoke tests"), e2e = find("End-to-end tests");
  if (!unit) fail(25, "no CI job named `Unit tests`");
  else if (!("pull_request" in unit.triggers) || !("push" in unit.triggers)) warn(25, `${unit.file}: \`Unit tests\` should run on every pull request and every push to main`);
  if (site && !smoke) warn(26, "the site publishes on push but has no `Smoke tests` job (the few most important workflows, 5 minutes or less, beside the unit tests)");
  if (!e2e) warn(26, "no `End-to-end tests` job");
  else if (runsOnPush(e2e.triggers)) warn(26, `${e2e.file}: \`End-to-end tests\` runs on every push or pull request; ordinary commits never wait for it: run it on a schedule and by hand`);
  else if (site && !("schedule" in e2e.triggers)) warn(26, `${e2e.file}: \`End-to-end tests\` of a site that publishes on push should run every night (schedule:)`);
  return { site, unit, smoke };
}

async function checkGithubRuns({ r, has, read, fail, warn }, { site, unit, smoke }) {
  if (r.path) { warn(11, "not on GitHub yet: no workflow runs to check"); return; }
  const OK = new Set(["success", "skipped", "neutral"]);
  const finishedOf = (rs) => rs.filter((x) => x.status === "completed" && x.conclusion !== "cancelled");
  let workflows = null, all = null;
  try {
    ({ workflows } = await gh(`/repos/${OWNER}/${r.repo}/actions/workflows?per_page=100`));
    ({ workflow_runs: all } = await gh(`/repos/${OWNER}/${r.repo}/actions/runs?branch=main&per_page=100`));
    for (const w of workflows.filter((w) => w.state === "active" && w.path.startsWith(".github/workflows/") && !(r.repo === SITE_REPO && w.path.endsWith("/audit.yml")))) {
      const runs = all.filter((x) => x.workflow_id === w.id), done = finishedOf(runs)[0];
      if (!done) { if (runs.length) warn(11, `${w.name}: no finished run on main yet (${runs[0].status})`); continue; }
      const trig = Object.keys(triggersOf(has(w.path) ? read(w.path) : ""));
      const manualOnly = trig.length === 1 && trig[0] === "workflow_dispatch";
      if (!OK.has(done.conclusion)) {
        const { jobs } = await gh(`/repos/${OWNER}/${r.repo}/actions/runs/${done.id}/jobs?per_page=100`);
        const bad = jobs.filter((j) => !OK.has(j.conclusion)), names = bad.map((j) => j.name).join(", ");
        if (bad.length && bad.every((j) => j.conclusion === "cancelled")) warn(11, `${w.name}: ${names} never ran (GitHub cancelled it, usually for want of a machine); re-run it (${done.html_url})`);
        else (manualOnly ? warn : fail)(11, `${w.name}: latest run on main ${done.conclusion}${manualOnly ? " (it runs only when started by hand)" : ""}: ${names} (${done.html_url})`);
      }
      if (runs[0] && runs[0].conclusion === "cancelled") warn(11, `${w.name}: the newest run was cancelled; re-run it (${runs[0].html_url})`);
    }
  } catch (e) { fail(11, `couldn't read workflow runs: ${e.message}`); }

  for (const [job, rule, level] of [[unit, 25, fail], [site ? smoke : null, 26, warn]]) {
    if (!job || !workflows || !all) continue;
    const want = job.name.replace(/ \(.*$/, "");
    try {
      const wf = workflows.find((w) => w.path === job.file), finished = finishedOf(all);
      const wfRuns = finished.filter((x) => wf && x.workflow_id === wf.id);
      const runs = (wfRuns.length ? wfRuns : finished).slice(0, 5);
      let found = null;
      for (const run of runs) {
        const { jobs: js } = await gh(`/repos/${OWNER}/${r.repo}/actions/runs/${run.id}/jobs?per_page=100`);
        const took = (j) => new Date(j.completed_at) - new Date(j.started_at);
        found = js.filter((j) => isJob(j.name, want) && j.conclusion === "success" && j.started_at && j.completed_at).sort((a, b) => took(b) - took(a))[0];
        if (found) break;
      }
      if (!found) { warn(rule, `no successful \`${want}\` job on main in the last ${runs.length} finished runs of ${job.file}`); continue; }
      const secs = Math.round((new Date(found.completed_at) - new Date(found.started_at)) / 1000);
      if (secs > 300) level(rule, `\`${want}\` took ${Math.floor(secs / 60)}m ${secs % 60}s on main; the limit is 5 minutes (${found.html_url})`);
    } catch (e) { warn(rule, `couldn't read the \`${want}\` job's runs: ${e.message}`); }
  }
  try {
    const rules = await gh(`/repos/${OWNER}/${r.repo}/rules/branches/main`);
    const contexts = rules.filter((x) => x.type === "required_status_checks").flatMap((x) => x.parameters.required_status_checks.map((c) => c.context));
    if (!contexts.some((c) => isJob(c, "Unit tests"))) warn(25, "main has no required `Unit tests` check (a ruleset's required status checks)");
  } catch (e) { warn(25, `couldn't read main's required checks: ${e.message}`); }
}

async function audit(r) {
  const out = [], fail = (rule, msg) => out.push({ level: "FAIL", rule, msg }), warn = (rule, msg) => out.push({ level: "warn", rule, msg });
  const dir = path.join(DIR, r.repo);
  fs.rmSync(dir, { recursive: true, force: true });
  const src = r.path || (LOCAL ? (r.repo === SITE_REPO ? ROOT : localClone(r.repo)) : null);
  if (LOCAL && !src) throw new Error("no local clone found beside this repo");
  execFileSync("git", ["clone", "-q", "--depth", "1", src ? `file://${src}` : `https://github.com/${OWNER}/${r.repo}.git`, dir]);
  const files = git(dir, ["ls-files"]).split("\n").filter(Boolean);
  const wfs = files.filter((f) => /^\.github\/workflows\/[^/]+\.ya?ml$/.test(f));
  const ctx = { r, files, wfs, has: (f) => files.includes(f), read: (f) => fs.readFileSync(path.join(dir, f), "utf8"), fail, warn };
  checkRepoMeta(ctx);
  await checkWorkflowFiles(ctx);
  checkDates(ctx);
  await checkGithubRuns(ctx, checkTestJobs(ctx));
  return out;
}

async function main() {
  fs.mkdirSync(DIR, { recursive: true });
  let failures = 0;
  const md = ["# Lab audit", ""];
  for (const r of repoList()) {
    let out;
    try { out = await audit(r); } catch (e) { out = [{ level: "FAIL", rule: "-", msg: `audit failed: ${e.message}` }]; }
    const f = out.filter((o) => o.level === "FAIL").length;
    failures += f;
    const head = `${r.repo} (${r.name}): ${f ? `${f} failing` : "passes"}${out.length > f ? `, ${out.length - f} warnings` : ""}`;
    console.log(head);
    md.push(`## ${head}`, "");
    for (const o of out) {
      console.log(`  ${o.level} rule ${o.rule}: ${o.msg}`);
      md.push(`- ${o.level} rule ${o.rule}: ${o.msg}`);
      if (process.env.GITHUB_ACTIONS) console.log(`::${o.level === "FAIL" ? "error" : "warning"}::${r.repo}: rule ${o.rule}: ${o.msg}`);
    }
    md.push("");
  }
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md.join("\n") + "\n");
  console.log(failures ? `\n${failures} failing. Rules: docs/lab-rules.md` : "\nEvery repository passes.");
  process.exitCode = failures ? 1 : 0;
}

if (require.main === module) main();
else module.exports = { undated, triggersOf, runsOnPush, jobsOf, isJob, DATED };
