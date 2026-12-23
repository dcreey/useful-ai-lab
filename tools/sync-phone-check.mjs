#!/usr/bin/env node
// Copies tools/phone-check.mjs into the shared workflow .github/workflows/lab-site-checks.yml, between its
// "phone-check.mjs:start" and "phone-check.mjs:end" lines. The workflow carries its own copy so a repo that calls it at a
// pinned commit runs the script from that same commit, with nothing else to fetch or pin.
// Usage: node tools/sync-phone-check.mjs [--check]   (--check: exit 1 if the copy differs; CI runs this)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const WF = path.join(ROOT, ".github/workflows/lab-site-checks.yml");
const script = fs.readFileSync(path.join(ROOT, "tools/phone-check.mjs"), "utf8");
if (script.includes("${{")) throw new Error("phone-check.mjs can't contain ${{ (GitHub would expand it in the workflow)");
if (/^PHONE_CHECK_EOF$/m.test(script)) throw new Error("phone-check.mjs can't contain the heredoc end line");
const wf = fs.readFileSync(WF, "utf8");
const m = /^([ \t]*)# phone-check\.mjs:start[^\n]*\n[\s\S]*?^[ \t]*# phone-check\.mjs:end[^\n]*$/m.exec(wf);
if (!m) throw new Error(`${WF} has no phone-check.mjs:start / :end lines`);
const ind = m[1];
const body = script.replace(/\n$/, "").split("\n").map((l) => (l ? ind + l : "")).join("\n");
const block = `${ind}# phone-check.mjs:start (a copy of tools/phone-check.mjs; run node tools/sync-phone-check.mjs after changing it)\n` +
  `${ind}cat > "$RUNNER_TEMP/phone-check.mjs" <<'PHONE_CHECK_EOF'\n${body}\n${ind}PHONE_CHECK_EOF\n${ind}# phone-check.mjs:end`;
const next = wf.slice(0, m.index) + block + wf.slice(m.index + m[0].length);
if (process.argv.includes("--check")) {
  if (next !== wf) { console.error("lab-site-checks.yml's copy of tools/phone-check.mjs is out of date: run node tools/sync-phone-check.mjs"); process.exit(1); }
  console.log("lab-site-checks.yml carries the current tools/phone-check.mjs");
} else if (next !== wf) { fs.writeFileSync(WF, next); console.log("Updated lab-site-checks.yml"); } else console.log("Already up to date");
