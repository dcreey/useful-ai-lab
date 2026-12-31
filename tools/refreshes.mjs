#!/usr/bin/env node
// Tracks manual refreshes across lab repos (rule 35) from each repo's refresh.yml.
// Usage: node tools/refreshes.mjs [--local] [--dir <folder>] [--issues] [--ics <file>] [--repo <name>] [--today YYYY-MM-DD]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

const OWNER = "dcreey";
const HOME_REPO = "useful-ai-lab";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
const LOCAL = flag("--local");
const TODAY = opt("--today") || new Date().toISOString().slice(0, 10);
const git = (dir, a) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

export function parseYaml(text) {
  const items = [];
  let cur = null, key = null;
  for (const raw of text.split("\n")) {
    const line = stripComment(raw);
    if (!line.trim()) continue;
    const indent = line.length - line.trimStart().length, t = line.trim();
    if (indent === 0 && t.startsWith("- ")) { cur = {}; items.push(cur); key = null; assign(cur, t.slice(2)); continue; }
    if (!cur) throw new Error(`refresh.yml: expected "- id: ..." at: ${raw}`);
    if (t.startsWith("- ") && key) { cur[key].push(scalar(t.slice(2))); continue; }
    key = assign(cur, t);
  }
  return items;
  function assign(obj, t) {
    const m = t.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!m) throw new Error(`refresh.yml: can't read: ${t}`);
    if (m[2] === "") { obj[m[1]] = []; return m[1]; }
    const s = m[2].trim();
    if (s[0] === "{" || s[0] === "[") {
      const [v, rest] = flow(s, 0);
      if (s.slice(rest).trim()) throw new Error(`refresh.yml: extra text after ${s}`);
      obj[m[1]] = v;
    } else obj[m[1]] = scalar(s);
    return null;
  }
}

function stripComment(s) {
  let q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === "\\" && q === '"') i++; else if (c === q) q = null; }
    else if (c === '"' || c === "'") q = c;
    else if (c === "#" && (i === 0 || /\s/.test(s[i - 1]))) return s.slice(0, i).trimEnd();
  }
  return s.trimEnd();
}

function flow(s, i) {
  const open = s[i], close = open === "{" ? "}" : "]", out = open === "{" ? {} : [];
  i++;
  for (;;) {
    while (/\s|,/.test(s[i] || "")) i++;
    if (s[i] === close) return [out, i + 1];
    if (i >= s.length) throw new Error(`refresh.yml: unclosed ${open} in ${s}`);
    let k = null, v;
    if (open === "{") {
      const m = s.slice(i).match(/^([A-Za-z_][\w-]*)\s*:\s*/);
      if (!m) throw new Error(`refresh.yml: bad key in ${s}`);
      k = m[1]; i += m[0].length;
    }
    if (s[i] === "{" || s[i] === "[") [v, i] = flow(s, i);
    else if (s[i] === '"' || s[i] === "'") { const j = endQuote(s, i); v = scalar(s.slice(i, j + 1)); i = j + 1; }
    else { let j = i; while (j < s.length && !",}]".includes(s[j])) j++; v = scalar(s.slice(i, j).trim()); i = j; }
    if (open === "{") out[k] = v; else out.push(v);
  }
}

function endQuote(s, i) {
  const q = s[i];
  for (let j = i + 1; j < s.length; j++) { if (q === '"' && s[j] === "\\") j++; else if (s[j] === q) return j; }
  throw new Error(`refresh.yml: unclosed quote in ${s}`);
}

function scalar(s) {
  s = s.trim();
  if (s.startsWith('"')) return JSON.parse(s);
  if (s.startsWith("'")) {
    if (s.length < 2 || !s.endsWith("'")) throw new Error(`refresh.yml: unclosed quote in ${s}`);
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return s === "true" ? true : s === "false" ? false : s;
}

const day = (d) => new Date(d + "T00:00:00Z");
const addDays = (d, n) => new Date(day(d).getTime() + n * 864e5).toISOString().slice(0, 10);
const diffDays = (a, b) => Math.round((day(a) - day(b)) / 864e5);
const pad = (n) => String(n).padStart(2, "0");
const ymd = (y, m, d) => `${y}-${pad(m)}-${pad(Math.min(d, new Date(Date.UTC(y, m, 0)).getUTCDate()))}`;

export function nextDue(item, lastDone, today = TODAY) {
  const s = item.schedule || {}, lead = item.lead_days ?? 14;
  if (s.once) return lastDone ? null : s.once;
  if (s.every_days) return lastDone ? addDays(lastDone, s.every_days) : today;
  let months, dom;
  if (s.monthly) { months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; dom = s.monthly; }
  else if (s.yearly) {
    const [m, d] = String(s.yearly).split("-").map(Number);
    if (!Number.isInteger(m) || m < 1 || m > 12 || !Number.isInteger(d) || d < 1 || d > 31) throw new Error(`${item.id}: bad yearly date: ${s.yearly}`);
    months = [m]; dom = d;
  } else if (s.months) {
    if (!Array.isArray(s.months) || !s.months.length) throw new Error(`${item.id}: schedule.months must be a non-empty list`);
    months = s.months; dom = s.day || 1;
  } else throw new Error(`${item.id}: schedule needs once, every_days, monthly, yearly or months`);
  const y0 = Number((lastDone || addDays(today, -400)).slice(0, 4)), dates = [];
  for (let y = y0 - 1; y <= y0 + 3; y++) for (const m of months) dates.push(ymd(y, m, dom));
  dates.sort();
  return dates.find((d) => (lastDone ? addDays(d, -lead) > lastDone : d >= today));
}

function repoList() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "projects.js"), "utf8"), ctx);
  const names = new Map([[HOME_REPO, "Useful AI Lab"]]);
  for (const p of ctx.window.PROJECTS || []) {
    for (const l of p.links || []) {
      const m = String(l.url).match(/^https:\/\/github\.com\/dcreey\/([\w.-]+)\/?$/);
      if (m && !names.has(m[1])) names.set(m[1], p.name);
    }
  }
  const only = opt("--repo");
  return [...names].filter(([r]) => !only || r === only).map(([repo, name]) => ({ repo, name }));
}

const LOCAL_NAMES = { "banana-bucks": "spend", "el-pie": "flasher", "credit-card-archive": "credit-cards" };
function cloneOf(repo, base) {
  if (LOCAL) {
    const parent = path.dirname(ROOT);
    for (const d of [repo, LOCAL_NAMES[repo]].filter(Boolean)) {
      const dir = path.join(parent, d);
      if (!fs.existsSync(path.join(dir, ".git"))) continue;
      const url = git(dir, ["remote", "get-url", "origin"]).replace(/\.git$/, "");
      if (url.endsWith(`/${OWNER}/${repo}`) || url.endsWith(`:${OWNER}/${repo}`)) return dir;
    }
    return null;
  }
  const dir = path.join(base, repo);
  if (!fs.existsSync(dir)) execFileSync("git", ["clone", "-q", "--filter=blob:none", `https://github.com/${OWNER}/${repo}.git`, dir], { stdio: "ignore" });
  return dir;
}

function lastDone(item, dir, closedIssues, key) {
  const w = item.done_when || {};
  if (w.issue === "closed") return closedIssues.get(key) || null;
  if (!w.path) throw new Error(`${item.id}: done_when needs path or issue: closed`);
  if (w.field) {
    const f = path.join(dir, w.path);
    if (!fs.existsSync(f)) return null;
    let v = JSON.parse(fs.readFileSync(f, "utf8"));
    for (const k of String(w.field).split(".")) v = v == null ? v : v[k];
    return (String(v ?? "").match(/^\d{4}-\d{2}-\d{2}/) || [])[0] || null;
  }
  return git(dir, ["log", "-1", "--format=%cs", ...(w.match ? [`-G${w.match}`] : []), "--", w.path]) || null;
}

const issueUrl = (p = "") => `/repos/${OWNER}/${HOME_REPO}/issues${p}`;
async function gh(method, url, body) {
  for (let attempt = 1; ; attempt++) {
    let r;
    try {
      r = await fetch(`https://api.github.com${url}`, {
        method,
        headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "useful-ai-lab-refreshes" },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      if (attempt < 3) { await new Promise((ok) => setTimeout(ok, attempt * 1500)); continue; }
      throw e;
    }
    if (r.status >= 500 && attempt < 3) { await new Promise((ok) => setTimeout(ok, attempt * 1500)); continue; }
    if (!r.ok) throw new Error(`${method} ${url}: HTTP ${r.status} ${await r.text()}`);
    return r.status === 204 ? null : r.json();
  }
}
async function refreshIssues(state) {
  const out = [];
  for (let page = 1; page < 20; page++) {
    const batch = await gh("GET", issueUrl(`?labels=refresh&state=${state}&per_page=100&page=${page}`));
    out.push(...batch);
    if (batch.length < 100) break;
  }
  return out;
}
const keyOf = (title) => (title.match(/\[([\w.-]+:[\w-]+)\]$/) || [])[1];

export function issueBody(r) {
  const it = r.item;
  return [
    `**${r.name}** (\`${r.repo}\`): ${it.what}`, "",
    `- Due: **${r.due}**${r.last ? ` (last done ${r.last})` : " (no record of it being done)"}`,
    `- Who: ${it.who || "owner"} · Time: ${it.est_time || "?"} · Cost: ${it.est_cost || "?"}`,
    it.why_manual ? `- Why it's manual: ${it.why_manual}` : null,
    it.confirm ? `- Still to confirm: ${it.confirm}` : null, "",
    it.steps?.length ? "Steps:\n" + it.steps.map((s, i) => `${i + 1}. ${s}`).join("\n") : null,
    it.agent_prompt ? "\nPrompt for an agent:\n\n```text\n" + it.agent_prompt + "\n```" : null, "",
    `This issue closes itself once the work shows up in \`${r.repo}\` (${JSON.stringify(it.done_when)}). From \`node tools/refreshes.mjs\` (lab rule 35).`,
  ].filter((l) => l !== null).join("\n");
}

const calendarBody = (rows) =>
  `Every manual refresh in the lab (lab rule 35), updated weekly by \`node tools/refreshes.mjs\`. Generated ${TODAY}.\n\n` +
  `| Due | Status | Project | What | Who | Last done |\n| --- | --- | --- | --- | --- | --- |\n` +
  rows.filter((r) => r.due).map((r) => `| ${r.due} | ${r.status} | ${r.name} | ${r.item.what} | ${r.item.who || "owner"} | ${r.last || "never"} |`).join("\n");

function ics(rows) {
  const esc = (s) => String(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const ev = rows.filter((r) => r.due).map((r) => [
    "BEGIN:VEVENT", `UID:${r.key}-${r.due}@usefulailab.org`, `DTSTAMP:${TODAY.replace(/-/g, "")}T000000Z`,
    `DTSTART;VALUE=DATE:${r.due.replace(/-/g, "")}`, `SUMMARY:${esc(`Refresh: ${r.name}: ${r.item.what}`)}`,
    `DESCRIPTION:${esc(`${r.item.who || "owner"}; ${r.item.est_time || ""}; ${r.item.agent_prompt || ""}`)}`, "END:VEVENT",
  ].join("\r\n"));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Useful AI Lab//refreshes//EN", ...ev, "END:VCALENDAR", ""].join("\r\n");
}

async function syncIssues(rows, open) {
  const openByKey = new Map(open.map((i) => [keyOf(i.title), i]));
  for (const r of rows) {
    const existing = openByKey.get(r.key), needs = r.due && r.status !== "later";
    const title = `Refresh due ${r.due}: ${r.name}: ${r.item.what} [${r.key}]`;
    if (needs && !existing) await gh("POST", issueUrl(), { title, body: issueBody(r), labels: ["refresh"], assignees: [OWNER] });
    else if (needs && existing) await gh("PATCH", issueUrl(`/${existing.number}`), { title, body: issueBody(r) });
    else if (!needs && existing) {
      await gh("POST", issueUrl(`/${existing.number}/comments`), { body: `Done: the work shows up in \`${r.repo}\` (last done ${r.last}). Next due ${r.due || "never"}.` });
      await gh("PATCH", issueUrl(`/${existing.number}`), { state: "closed", state_reason: "completed" });
    }
  }
  const cal = (await gh("GET", issueUrl("?labels=refresh-calendar&state=open&per_page=5")))[0];
  if (cal) await gh("PATCH", issueUrl(`/${cal.number}`), { body: calendarBody(rows) });
  else await gh("POST", issueUrl(), { title: "Refresh calendar", body: calendarBody(rows), labels: ["refresh-calendar"], assignees: [OWNER] });
}

async function main() {
  const dirOpt = opt("--dir"), base = dirOpt || fs.mkdtempSync(path.join(os.tmpdir(), "lab-refresh-"));
  fs.mkdirSync(base, { recursive: true });
  try {
    const useIssues = flag("--issues"), closed = new Map();
    let open = [];
    if (useIssues) {
      for (const i of await refreshIssues("closed")) { const k = keyOf(i.title); if (k && (!closed.get(k) || i.closed_at.slice(0, 10) > closed.get(k))) closed.set(k, i.closed_at.slice(0, 10)); }
      open = (await refreshIssues("open")).filter((i) => keyOf(i.title));
    }
    const rows = [], problems = [];
    for (const { repo, name } of repoList()) {
      const dir = repo === HOME_REPO ? ROOT : cloneOf(repo, base);
      if (!dir) { problems.push(`${repo}: no local clone`); continue; }
      const file = path.join(dir, "refresh.yml");
      if (!fs.existsSync(file)) { problems.push(`${repo}: no refresh.yml (lab rule 35)`); continue; }
      let items;
      try { items = parseYaml(fs.readFileSync(file, "utf8")); } catch (e) { problems.push(`${repo}: ${e.message}`); continue; }
      for (const item of items) {
        const key = `${repo}:${item.id}`;
        try {
          const last = lastDone(item, dir, closed, key), due = nextDue(item, last), lead = item.lead_days ?? 14;
          const status = !due ? "done" : !last && due <= TODAY ? "no record" : due < TODAY ? `overdue ${diffDays(TODAY, due)}d` : addDays(due, -lead) <= TODAY ? "due soon" : "later";
          rows.push({ repo, name, item, key, last, due, status, lead });
        } catch (e) { problems.push(`${key}: ${e.message}`); }
      }
    }
    rows.sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
    for (const r of rows) console.log(`${(r.due || "done").padEnd(10)}  ${r.status.padEnd(12)}  ${r.name}: ${r.item.what}  (${r.item.who || "owner"}; last ${r.last || "never"})`);
    for (const p of problems) console.log(`PROBLEM  ${p}`);
    if (opt("--ics")) fs.writeFileSync(opt("--ics"), ics(rows));
    if (useIssues) await syncIssues(rows, open);
    const late = rows.filter((r) => r.due && r.last && diffDays(TODAY, r.due) > 30);
    if (late.length || problems.length) {
      for (const r of late) console.error(`FAIL rule 35: ${r.key} is ${diffDays(TODAY, r.due)} days overdue`);
      process.exit(1);
    }
  } finally {
    if (!dirOpt) fs.rmSync(base, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.message); process.exit(2); });
}
