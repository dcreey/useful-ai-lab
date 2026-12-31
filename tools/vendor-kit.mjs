#!/usr/bin/env node
// Vendors pinned kit/ scripts into lab repos and checks SHA-256 hashes.
// Usage: node tools/vendor-kit.mjs (<sha> <dir> [--files a,b] [--from <clone>] | --check <dir> | --sums)
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const KIT = path.join(ROOT, "kit");
const SCRIPTS = ["ai-copy.js", "url-state.js"];
const HEADER = /^\/\/ Vendored from github\.com\/dcreey\/useful-ai-lab kit\/(\S+) at ([0-9a-f]{40}) \(sha256 ([0-9a-f]{64}) of the lines below\)\.[^\n]*\n/;
const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const die = (msg) => { console.error(msg); process.exit(1); };

export const sums = (dir = KIT) => fs.readdirSync(dir)
  .filter((f) => f !== "SHA256SUMS" && fs.statSync(path.join(dir, f)).isFile()).sort()
  .map((f) => `${sha256(fs.readFileSync(path.join(dir, f), "utf8"))}  ${f}`).join("\n") + "\n";

export function check(dir) {
  return fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort().map((f) => {
    const text = fs.readFileSync(path.join(dir, f), "utf8"), m = HEADER.exec(text);
    if (!m) return { file: f, ok: null, why: "not vendored from the kit" };
    const ok = sha256(text.slice(m[0].length)) === m[3];
    return { file: f, ok, why: ok ? `kit/${m[1]} at ${m[2].slice(0, 7)}` : "edited since it was vendored: vendor it again, don't edit it" };
  });
}

export const vendored = (name, sha, body) =>
  `// Vendored from github.com/dcreey/useful-ai-lab kit/${name} at ${sha} (sha256 ${sha256(body)} of the lines below). Don't edit: change the kit there and run tools/vendor-kit.mjs.\n${body}`;

async function fetchKit(sha, name, from) {
  const repo = from || ROOT;
  try {
    execFileSync("git", ["-C", repo, "cat-file", "-e", `${sha}^{commit}`], { stdio: "ignore" });
    return execFileSync("git", ["-C", repo, "show", `${sha}:kit/${name}`], { encoding: "utf8" });
  } catch { if (from) die(`${from} doesn't have commit ${sha} (git fetch there first)`); }
  const r = await fetch(`https://raw.githubusercontent.com/dcreey/useful-ai-lab/${sha}/kit/${name}`);
  if (!r.ok) die(`couldn't fetch kit/${name} at ${sha}: HTTP ${r.status} (is the commit pushed?)`);
  return r.text();
}

async function main() {
  if (args[0] === "--sums") { fs.writeFileSync(path.join(KIT, "SHA256SUMS"), sums()); console.log("Wrote kit/SHA256SUMS"); return; }
  if (args[0] === "--check") {
    if (!args[1]) die("usage: node tools/vendor-kit.mjs --check <folder>");
    const res = check(args[1]).filter((r) => r.ok !== null);
    if (!res.length) die(`no vendored kit files in ${args[1]}`);
    for (const r of res) console.log(`${r.ok ? "ok  " : "FAIL"} ${r.file}: ${r.why}`);
    if (res.some((r) => !r.ok)) process.exit(1);
    return;
  }
  const from = opt("--from"), files = (opt("--files") || SCRIPTS.join(",")).split(",").filter(Boolean), [sha, dest] = args;
  if (!/^[0-9a-f]{40}$/.test(sha || "") || !dest) die("usage: node tools/vendor-kit.mjs <full 40-character commit sha> <folder> [--files a.js,b.js] [--from <clone>]");
  for (const f of files) if (!SCRIPTS.includes(f)) die(`kit/${f} isn't a kit script (${SCRIPTS.join(", ")}); copy templates by hand`);
  const want = new Map((await fetchKit(sha, "SHA256SUMS", from)).trim().split("\n").map((l) => l.split(/\s+/)).map(([h, f]) => [f, h]));
  fs.mkdirSync(dest, { recursive: true });
  for (const f of files) {
    const body = await fetchKit(sha, f, from);
    if (want.get(f) !== sha256(body)) die(`kit/${f} at ${sha} doesn't match that commit's kit/SHA256SUMS; nothing written for it`);
    fs.writeFileSync(path.join(dest, f), vendored(f, sha, body));
    console.log(`Vendored kit/${f} at ${sha.slice(0, 7)} into ${path.join(dest, f)}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
