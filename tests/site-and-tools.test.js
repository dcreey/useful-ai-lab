// Regression tests for render.js, build-pages.js, tools/audit-repos.js and tools/refreshes.mjs
// (rules 37 and 38: missing/unreadable values never look like facts, external repos stay out of lab audits).
// Run: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const R = require("../render.js");
const Audit = require("../tools/audit-repos.js");

const ROOT = path.join(__dirname, "..");

test("render.js shows Not checked yet when updated is missing, and filters external repos and unsafe URLs", () => {
  const sample = {
    slug: "demo", name: "Demo", status: "beta", tagline: "Test", description: "Desc",
    updated: null,
    links: [
      { label: "Code", url: "https://github.com/dcreey/demo" },
      { label: "Third party", url: "https://github.com/other/external-repo", external: true },
      { label: "Bad", url: "javascript:alert(1)" },
    ],
  };
  assert.match(R.cardHtml(sample, {}), /Not checked yet/);
  assert.match(R.detailHtml(sample, {}), /Not checked yet/);
  assert.doesNotMatch(R.detailHtml(sample, {}), /javascript:/);
  assert.deepStrictEqual(R.repoUrls(sample), ["https://github.com/dcreey/demo"]);
  assert.strictEqual(R.safeUrl("javascript:alert(1)"), "");
  assert.strictEqual(R.safeUrl("https://usefulailab.org"), "https://usefulailab.org");
});

test("principles.html audit prompt excludes external third-party repositories", () => {
  const html = fs.readFileSync(path.join(ROOT, "dist/principles.html"), "utf8");
  assert.match(html, /github\.com\/dcreey\/useful-ai-lab/);
  assert.doesNotMatch(html, /yaelwrites/);
  assert.doesNotMatch(html, /mjcrepeau\/retirement-planner/);
});

test("attributed projects credit real owners and never say from Useful AI Lab (rule 40)", () => {
  const vm = require("node:vm");
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "projects.js"), "utf8"), ctx);
  const attributed = ctx.window.PROJECTS.filter((p) => p.credit);
  assert.ok(attributed.length > 0);
  for (const p of attributed) {
    assert.strictEqual(p.sponsor, false, `${p.slug}: sponsor must be false`);
    const prompt = R.auditPrompt(p);
    assert.doesNotMatch(prompt, /from Useful AI Lab/, `${p.slug}: auditPrompt claimed lab ownership`);
    assert.ok(prompt.includes(p.credit), `${p.slug}: auditPrompt missing creator`);
    assert.match(prompt, /not made or owned by Useful AI Lab/, `${p.slug}: auditPrompt missing independence note`);
    const detail = R.detailHtml(p, ctx.window.SITE);
    assert.match(detail, /class="credit-note"/, `${p.slug}: detailHtml missing top credit notice`);
    assert.ok(detail.includes(p.credit), `${p.slug}: detailHtml missing creator`);
  }
  const labMade = ctx.window.PROJECTS.filter((p) => !p.credit);
  assert.ok(labMade.length > 0);
  for (const p of labMade) {
    assert.match(R.cardHtml(p, ctx.window.AREAS), /By Useful AI Lab/, `${p.slug}: card missing By Useful AI Lab`);
    assert.match(R.detailHtml(p, ctx.window.SITE), /<p class="credit-note">By Useful AI Lab<\/p>/, `${p.slug}: detail missing By Useful AI Lab`);
  }
});

test("audit-repos undated rejects missing, malformed, impossible calendar, and future dates while allowing null", () => {
  const now = Date.parse("2026-12-30T12:00:00Z");
  const bad = Audit.undated([
    { id: "ok", date: "2026-12-30" },
    { id: "unchecked", date: null },
    { id: "empty", date: "" },
    { id: "missing", date: undefined },
    { id: "garbage", date: "December 2026" },
    { id: "feb31", date: "2026-02-31" },
    { id: "future", date: "2027-01-15" },
  ], now);
  assert.deepStrictEqual(bad.map((e) => e.id), ["empty", "missing", "garbage", "feb31", "future"]);
});

test("audit-repos triggersOf and runsOnPush handle inline and block workflow triggers", () => {
  assert.deepStrictEqual(Object.keys(Audit.triggersOf("on: workflow_dispatch\njobs:\n")), ["workflow_dispatch"]);
  assert.deepStrictEqual(Object.keys(Audit.triggersOf("on: [push, pull_request]\n")), ["push", "pull_request"]);
  assert.strictEqual(Audit.runsOnPush(Audit.triggersOf("on: workflow_dispatch\n")), false);
  assert.strictEqual(Audit.runsOnPush(Audit.triggersOf("on:\n  push:\n    branches: [main]\n")), true);
  assert.strictEqual(Audit.runsOnPush(Audit.triggersOf("on:\n  schedule:\n    - cron: '0 0 * * *'\n")), false);
});

test("refreshes parseYaml, nextDue and issueBody reject unreadable inputs instead of guessing", async () => {
  const Ref = await import("../tools/refreshes.mjs");
  const items = Ref.parseYaml(fs.readFileSync(path.join(ROOT, "refresh.yml"), "utf8"));
  assert.ok(items.length > 0);
  assert.throws(() => Ref.parseYaml("- id: bad\n  what: 'unclosed\n"), /unclosed quote/);
  assert.throws(() => Ref.nextDue({ id: "bad-year", schedule: { yearly: "13-99" } }, null, "2026-12-30"), /bad yearly/);
  assert.throws(() => Ref.nextDue({ id: "empty-months", schedule: { months: [] } }, null, "2026-12-30"), /non-empty/);
  assert.strictEqual(Ref.nextDue({ id: "ok", schedule: { yearly: "06-15" }, lead_days: 14 }, "2026-06-10", "2026-12-30"), "2027-06-15");
  const body = Ref.issueBody({
    repo: "demo", name: "Demo", due: "2027-01-05", last: null,
    item: { what: "Check rates", done_when: { path: "data.json" } },
  });
  assert.match(body, /\*\*Demo\*\*.*\n\n- Due:/);
});
