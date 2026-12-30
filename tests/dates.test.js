// Lab rule 38: every project shows its own updated date, on its card and on its page, in every language.
// Run: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync, spawnSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..");
const copy = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lab-dates-"));
  for (const f of execFileSync("git", ["-C", ROOT, "ls-files"], { encoding: "utf8" }).split("\n")) {
    if (!f || /^(\.claude|\.github|docs)\//.test(f) || !fs.existsSync(path.join(ROOT, f))) continue;
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  }
  return dir;
};

test("every entry shows its date", () => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "projects.js"), "utf8"), ctx);
  const R = require("../render.js");
  for (const [code, locale] of [["en", "en-US"], ["es", "es-US"], ["fr", "fr-FR"], ["de", "de-DE"]]) {
    const dict = code === "en" ? {} : JSON.parse(fs.readFileSync(path.join(ROOT, `i18n/${code}.json`), "utf8"));
    R.setLang(code, locale, code === "en" ? "" : `/${code}`, dict);
    for (const p of ctx.window.PROJECTS) {
      const line = `${dict.Updated || "Updated"} ${R.fmtDate(p.updated)}`;
      assert.match(p.updated || "", /^\d{4}-\d\d-\d\d$/, p.slug);
      const text = R.cardHtml(p, ctx.window.AREAS).replace(/<[^>]+>/g, "");
      assert.ok(text.includes(line), `${code} card for ${p.slug} shows "${line}"`);
      const page = R.detailHtml(p, ctx.window.SITE || {}).replace(/<[^>]+>/g, "");
      assert.ok(page.includes((dict.Updated || "Updated") + R.fmtDate(p.updated)), `${code} page for ${p.slug} shows "${line}"`);
    }
  }
  R.setLang("en", "en-US", "", {});
});

test("a project with no date stops the build", () => {
  const dir = copy();
  try {
    const f = path.join(dir, "projects.js");
    fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/updated: "\d{4}-\d\d-\d\d"/, 'updated: ""'));
    const r = spawnSync("sh", ["build.sh"], { cwd: dir, encoding: "utf8" });
    assert.notEqual(r.status, 0);
    assert.match(r.stderr + r.stdout, /needs an updated date/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
