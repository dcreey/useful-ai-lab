// The repo's shared tools: kit/SHA256SUMS is current, vendor-kit writes and checks copies, and the shared workflow
// carries the current phone check. Run: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");

test("kit/SHA256SUMS matches the kit (node tools/vendor-kit.mjs --sums)", async () => {
  const V = await import("../tools/vendor-kit.mjs");
  assert.strictEqual(fs.readFileSync(path.join(ROOT, "kit/SHA256SUMS"), "utf8"), V.sums());
});

test("vendored copies carry their commit and hash, and --check catches an edit", async () => {
  const V = await import("../tools/vendor-kit.mjs");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kit-"));
  const sha = "a".repeat(40);
  const body = fs.readFileSync(path.join(ROOT, "kit/ai-copy.js"), "utf8");
  fs.writeFileSync(path.join(dir, "ai-copy.js"), V.vendored("ai-copy.js", sha, body));
  fs.writeFileSync(path.join(dir, "app.js"), "// the site's own\n");
  let res = V.check(dir);
  assert.deepStrictEqual(res.map((r) => [r.file, r.ok]), [["ai-copy.js", true], ["app.js", null]]);
  // the copy still loads
  assert.strictEqual(require(path.join(dir, "ai-copy.js")).MAX_LINK, 6000);
  fs.appendFileSync(path.join(dir, "ai-copy.js"), "// a hand edit\n");
  res = V.check(dir);
  assert.strictEqual(res[0].ok, false);
  fs.rmSync(dir, { recursive: true });
});

test("vendor-kit copies from a commit of a local clone", () => {
  let head;
  try { head = execFileSync("git", ["-C", ROOT, "log", "-1", "--format=%H", "--", "kit/SHA256SUMS"], { encoding: "utf8" }).trim(); } catch { head = ""; }
  if (!head) return; // the kit isn't committed yet
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kit-"));
  execFileSync("node", [path.join(ROOT, "tools/vendor-kit.mjs"), head, dir, "--from", ROOT]);
  const out = execFileSync("node", [path.join(ROOT, "tools/vendor-kit.mjs"), "--check", dir], { encoding: "utf8" });
  assert.match(out, /ok {3}ai-copy\.js/);
  assert.match(out, /ok {3}url-state\.js/);
  fs.rmSync(dir, { recursive: true });
});

test("lab-site-checks.yml carries the current tools/phone-check.mjs", () => {
  execFileSync("node", [path.join(ROOT, "tools/sync-phone-check.mjs"), "--check"], { stdio: "pipe" });
});
