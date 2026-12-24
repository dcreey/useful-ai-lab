#!/usr/bin/env node
// Tracks every lab repo's manual refreshes (lab rule 35): reads each repo's refresh.yml, works out when each item was
// last done (from the repo itself) and when it's next due, and prints a calendar.
//
// Usage: node tools/refreshes.mjs [--local] [--dir <clone folder>] [--issues] [--ics <file>] [--repo <name>]
//   --local   read the sibling clones in ../ (this Mac) instead of cloning from GitHub
//   --dir     where to clone the repos (default: a temp folder); clones keep full history but no file contents
//   --issues  open a GitHub issue in this repo for each item coming due, close it when done, and keep the
//             "Refresh calendar" issue up to date (needs GH_TOKEN with issues: write on this repo)
//   --ics     also write the calendar as an .ics file
// Exits 1 if any item is more than 30 days overdue. No dependencies: Node's standard library and git.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

const OWNER = "dcreey";
const HOME_REPO = "useful-ai-lab";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
const LOCAL = flag("--local");
const OVERDUE_FAIL_DAYS = 30;
const TODAY = (opt("--today") || new Date().toISOString().slice(0, 10));

// --- a small YAML reader for refresh.yml: a list of mappings with scalars, quoted strings, flow maps and flow lists ---
export function parseYaml(text) {
  const items = [];
  let cur = null;
  let key = null; // a key whose value is a block list ("steps:" followed by "  - ...")
  for (const raw of text.split("\n")) {
    const line = stripComment(raw);
    if (!line.trim()) continue;
    const indent = line.length - line.trimStart().length;
    const t = line.trim();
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
    obj[m[1]] = value(m[2]);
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
function value(s) {
  s = s.trim();
  if (s.startsWith("{") || s.startsWith("[")) { const [v, rest] = flow(s, 0); if (s.slice(rest).trim()) throw new Error(`refresh.yml: extra text after ${s}`); return v; }
  return scalar(s);
}
function flow(s, i) {
  const open = s[i];
  const close = open === "{" ? "}" : "]";
  const out = open === "{" ? {} : [];
  i++;
  for (;;) {
    while (/\s|,/.test(s[i] || "")) i++;
    if (s[i] === close) return [out, i + 1];
    if (i >= s.length) throw new Error(`refresh.yml: unclosed ${open} in ${s}`);
    let k = null;
    if (open === "{") {
      const m = s.slice(i).match(/^([A-Za-z_][\w-]*)\s*:\s*/);
      if (!m) throw new Error(`refresh.yml: bad key in ${s}`);
      k = m[1]; i += m[0].length;
    }
    let v;
    if (s[i] === "{" || s[i] === "[") [v, i] = flow(s, i);
    else if (s[i] === '"' || s[i] === "'") { const j = endQuote(s, i); v = scalar(s.slice(i, j + 1)); i = j + 1; }
    else { let j = i; while (j < s.length && !",}]".includes(s[j])) j++; v = scalar(s.slice(i, j).trim()); i = j; }
    if (open === "{") out[k] = v; else out.push(v);
  }
}
function endQuote(s, i) {
  const q = s[i];
  for (let j = i + 1; j < s.length; j++) { if (q === '"' && s[j] === "\\") { j++; continue; } if (s[j] === q) return j; }
  throw new Error(`refresh.yml: unclosed quote in ${s}`);
}
function scalar(s) {
  s = s.trim();
  if (s.startsWith('"')) return JSON.parse(s);
  if (s.startsWith("'")) return s.slice(1, -1).replace(/''/g, "'");
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  if (s === "true" || s === "false") return s === "true";
  return s;
}

// --- dates ---
const day = (d) => new Date(d + "T00:00:00Z");
const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => iso(new Date(day(d).getTime() + n * 86400000));
const diffDays = (a, b) => Math.round((day(a) - day(b)) / 86400000);
const pad = (n) => String(n).padStart(2, "0");
const ymd = (y, m, d) => { const last = new Date(Date.UTC(y, m, 0)).getUTCDate(); return `${y}-${pad(m)}-${pad(Math.min(d, last))}`; };

// The next date the item is due. Work done within lead_days before a scheduled date counts for that date.
export function nextDue(item, lastDone, today = TODAY) {
  const s = item.schedule || {};
  const lead = item.lead_days ?? 14;
  if (s.once) return lastDone ? null : s.once;
  if (s.every_days) return lastDone ? addDays(lastDone, s.every_days) : today;
  let months, dom;
  if (s.monthly) { months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; dom = s.monthly; }
  else if (s.yearly) { const [m, d] = String(s.yearly).split("-").map(Number); months = [m]; dom = d; }
  else if (s.months) { months = s.months; dom = s.day || 1; }
  else throw new Error(`${item.id}: schedule needs once, every_days, monthly, yearly or months`);
  // With no record of it ever being done, the next scheduled date from today on is due (no backlog of missed dates).
  const from = lastDone || addDays(today, -400);
  const y0 = Number(from.slice(0, 4));
  const dates = [];
  for (let y = y0 - 1; y <= y0 + 3; y++) for (const m of months) dates.push(ymd(y, m, dom));
  dates.sort();
  if (!lastDone) return dates.find((d) => d >= today);
  return dates.find((d) => addDays(d, -lead) > lastDone);
}

// --- where each repo is ---
function repoList() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "projects.js"), "utf8"), ctx);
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
// Local folders whose names differ from their repo. Only these and ../<repo> are looked at: --local never walks
// the other folders beside this repo.
const LOCAL_NAMES = { "banana-bucks": "spend", "el-pie": "flasher", "credit-card-archive": "credit-cards" };
function localClone(repo) {
  const parent = path.dirname(ROOT);
  for (const d of [repo, LOCAL_NAMES[repo]].filter(Boolean)) {
    const dir = path.join(parent, d);
    if (!fs.existsSync(path.join(dir, ".git"))) continue;
    const url = git(dir, ["remote", "get-url", "origin"]).replace(/\.git$/, "");
    if (url.endsWith(`/${repo}`) || url.endsWith(`:${OWNER}/${repo}`)) return dir;
  }
  return null;
}
function cloneOf(repo, base) {
  if (LOCAL) return localClone(repo);
  const dir = path.join(base, repo);
  if (!fs.existsSync(dir)) execFileSync("git", ["clone", "-q", "--filter=blob:none", `https://github.com/${OWNER}/${repo}.git`, dir], { stdio: "ignore" });
  return dir;
}
const git = (dir, a) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

// --- when it was last done ---
function lastDone(item, dir, closedIssues, key) {
  const w = item.done_when || {};
  if (w.issue === "closed") return closedIssues.get(key) || null;
  if (!w.path) throw new Error(`${item.id}: done_when needs path or issue: closed`);
  if (w.field) {
    const f = path.join(dir, w.path);
    if (!fs.existsSync(f)) return null;
    let v = JSON.parse(fs.readFileSync(f, "utf8"));
    for (const k of String(w.field).split(".")) v = v == null ? v : v[k];
    const m = String(v ?? "").match(/^\d{4}-\d{2}-\d{2}/);
    return m ? m[0] : null;
  }
  const a = ["log", "-1", "--format=%cs"];
  if (w.match) a.push(`-G${w.match}`);
  return git(dir, [...a, "--", w.path]) || null;
}

// --- GitHub issues in this repo ---
async function gh(method, url, body) {
  const r = await fetch(`https://api.github.com${url}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "useful-ai-lab-refreshes" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`${method} ${url}: HTTP ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}
async function refreshIssues(state) {
  const out = [];
  for (let page = 1; page < 20; page++) {
    const batch = await gh("GET", `/repos/${OWNER}/${HOME_REPO}/issues?labels=refresh&state=${state}&per_page=100&page=${page}`);
    out.push(...batch);
    if (batch.length < 100) break;
  }
  return out;
}
const marker = (key) => `[${key}]`;
const keyOf = (title) => (title.match(/\[([\w.-]+:[\w-]+)\]$/) || [])[1];

function issueBody(r) {
  const it = r.item;
  return [
    `**${r.name}** (\`${r.repo}\`): ${it.what}`,
    "",
    `- Due: **${r.due}**${r.last ? ` (last done ${r.last})` : " (no record of it being done)"}`,
    `- Who: ${it.who || "owner"} · Time: ${it.est_time || "?"} · Cost: ${it.est_cost || "?"}`,
    it.why_manual ? `- Why it's manual: ${it.why_manual}` : "",
    it.confirm ? `- Still to confirm: ${it.confirm}` : "",
    "",
    it.steps && it.steps.length ? "Steps:\n" + it.steps.map((s, i) => `${i + 1}. ${s}`).join("\n") : "",
    it.agent_prompt ? "\nPrompt for an agent:\n\n```text\n" + it.agent_prompt + "\n```" : "",
    "",
    `This issue closes itself once the work shows up in \`${r.repo}\` (${JSON.stringify(it.done_when)}). From \`node tools/refreshes.mjs\` (lab rule 35).`,
  ].filter((l) => l !== "").join("\n");
}

function calendarBody(rows) {
  const line = (r) => `| ${r.due || "done"} | ${r.status} | ${r.name} | ${r.item.what} | ${r.item.who || "owner"} | ${r.last || "never"} |`;
  const head = "| Due | Status | Project | What | Who | Last done |\n| --- | --- | --- | --- | --- | --- |";
  return `Every manual refresh in the lab (lab rule 35), updated weekly by \`node tools/refreshes.mjs\`. Generated ${TODAY}.\n\n${head}\n${rows.filter((r) => r.due).map(line).join("\n")}`;
}

function ics(rows) {
  const esc = (s) => String(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const ev = rows.filter((r) => r.due).map((r) => [
    "BEGIN:VEVENT",
    `UID:${r.key}-${r.due}@usefulailab.org`,
    `DTSTAMP:${TODAY.replace(/-/g, "")}T000000Z`,
    `DTSTART;VALUE=DATE:${r.due.replace(/-/g, "")}`,
    `SUMMARY:${esc(`Refresh: ${r.name}: ${r.item.what}`)}`,
    `DESCRIPTION:${esc(`${r.item.who || "owner"}; ${r.item.est_time || ""}; ${r.item.agent_prompt || ""}`)}`,
    "END:VEVENT",
  ].join("\r\n"));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Useful AI Lab//refreshes//EN", ...ev, "END:VCALENDAR", ""].join("\r\n");
}

async function main() {
  const base = opt("--dir") || fs.mkdtempSync(path.join(os.tmpdir(), "lab-refresh-"));
  fs.mkdirSync(base, { recursive: true });
  const useIssues = flag("--issues");
  const closed = new Map();
  let open = [];
  if (useIssues) {
    for (const i of await refreshIssues("closed")) { const k = keyOf(i.title); if (k && (!closed.get(k) || i.closed_at.slice(0, 10) > closed.get(k))) closed.set(k, i.closed_at.slice(0, 10)); }
    open = (await refreshIssues("open")).filter((i) => keyOf(i.title));
  }
  const rows = [];
  const problems = [];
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
        const last = lastDone(item, dir, closed, key);
        const due = nextDue(item, last);
        const lead = item.lead_days ?? 14;
        const status = !due ? "done" : !last && due <= TODAY ? "no record" : due < TODAY ? `overdue ${diffDays(TODAY, due)}d` : addDays(due, -lead) <= TODAY ? "due soon" : "later";
        rows.push({ repo, name, item, key, last, due, status, lead });
      } catch (e) { problems.push(`${key}: ${e.message}`); }
    }
  }
  rows.sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
  for (const r of rows) console.log(`${(r.due || "done").padEnd(10)}  ${r.status.padEnd(12)}  ${r.name}: ${r.item.what}  (${r.item.who || "owner"}; last ${r.last || "never"})`);
  for (const p of problems) console.log(`PROBLEM  ${p}`);

  if (opt("--ics")) fs.writeFileSync(opt("--ics"), ics(rows));

  if (useIssues) {
    const openByKey = new Map(open.map((i) => [keyOf(i.title), i]));
    for (const r of rows) {
      const existing = openByKey.get(r.key);
      const needs = r.due && r.status !== "later";
      const title = `Refresh due ${r.due}: ${r.name}: ${r.item.what} ${marker(r.key)}`;
      if (needs && !existing) await gh("POST", `/repos/${OWNER}/${HOME_REPO}/issues`, { title, body: issueBody(r), labels: ["refresh"], assignees: [OWNER] });
      else if (needs && existing) await gh("PATCH", `/repos/${OWNER}/${HOME_REPO}/issues/${existing.number}`, { title, body: issueBody(r) });
      else if (!needs && existing) {
        await gh("POST", `/repos/${OWNER}/${HOME_REPO}/issues/${existing.number}/comments`, { body: `Done: the work shows up in \`${r.repo}\` (last done ${r.last}). Next due ${r.due || "never"}.` });
        await gh("PATCH", `/repos/${OWNER}/${HOME_REPO}/issues/${existing.number}`, { state: "closed", state_reason: "completed" });
      }
    }
    const calTitle = "Refresh calendar";
    const cal = (await gh("GET", `/repos/${OWNER}/${HOME_REPO}/issues?labels=refresh-calendar&state=open&per_page=5`))[0];
    if (cal) await gh("PATCH", `/repos/${OWNER}/${HOME_REPO}/issues/${cal.number}`, { body: calendarBody(rows) });
    else await gh("POST", `/repos/${OWNER}/${HOME_REPO}/issues`, { title: calTitle, body: calendarBody(rows), labels: ["refresh-calendar"], assignees: [OWNER] });
  }

  // Items with no record of ever being done get a reminder but don't fail the run: there's no date to be late from.
  const late = rows.filter((r) => r.due && r.last && diffDays(TODAY, r.due) > OVERDUE_FAIL_DAYS);
  if (late.length || problems.length) {
    for (const r of late) console.error(`FAIL rule 35: ${r.key} is ${diffDays(TODAY, r.due)} days overdue`);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(2); });
