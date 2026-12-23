// The shared kit (kit/): Copy for AI text and links, and the URL state helpers. Run: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const A = require("../kit/ai-copy.js");
const U = require("../kit/url-state.js");

const URL0 = "https://example.usefulailab.org/?st=TX";
const view = (rows) => ({
  intro: "Example Site prices for Texas.", url: URL0,
  mine: ["My usage: 1,000 kWh a month"], withheld: "My own usage is left out.",
  blocks: [
    { heading: "Plans", lines: ["All plans in Texas.", { text: "My bill would be $120.", mine: true }],
      table: { head: ["Plan", "Price", { h: "My cost", mine: true }], rows, noun: "plans" } },
    { heading: "Mine only", mine: true, lines: ["secret"] },
  ],
  sources: ["Power to Choose, December 2026"], caveats: ["Prices change daily."], question: "Which plan is cheapest?",
});
const rows = (n) => Array.from({ length: n }, (_, i) => [`Plan ${i} | x\ny`, `${10 + i}¢`, `$${100 + i}`]);

test("the four AI chats use the tested link formats", () => {
  assert.deepStrictEqual(A.AI_CHATS.map((c) => c.url), ["https://claude.ai/new?q=", "https://chatgpt.com/?prompt=", "https://grok.com/?q=", "https://www.perplexity.ai/?q="]);
  assert.strictEqual(A.MAX_LINK, 6000);
  assert.strictEqual(A.MAX_TEXT, 20000);
});

test("personal lines, blocks and columns are left out unless chosen", () => {
  const t = A.build(view(rows(3)));
  assert.match(t, /My own usage is left out/);
  assert.doesNotMatch(t, /1,000 kWh|\$120|My cost|secret|\$100/);
  assert.match(t, /\| Plan \| Price \|/);
  assert.match(t, /Plan 0 \/ x y/, "cells lose pipes and line breaks");
  assert.match(t, /Sources: Power to Choose/);
  assert.match(t, /Suggested question: Which plan is cheapest\?/);
  assert.match(t, /say so rather than guess/);
  const m = A.build(view(rows(3)), { includeMine: true });
  assert.match(m, /1,000 kWh/); assert.match(m, /\$120/); assert.match(m, /My cost/); assert.match(m, /secret/);
});

test("a big table is cut from the end to fit, and says how many it shows", () => {
  const t = A.build(view(rows(3000)));
  assert.ok(t.length <= A.MAX_TEXT, t.length);
  assert.match(t, /\(The first \d+ of 3000 plans\. All of them: https:\/\/example/);
  assert.match(t, /\| Plan 0 /);
  assert.ok(t.length > A.MAX_TEXT * 0.8, "fills most of the room");
});

test("text with no table to cut is capped with a note", () => {
  const t = A.build({ intro: "x".repeat(30000), url: URL0 }, { max: 1000 });
  assert.strictEqual(t.length, 1000);
  assert.match(t, /cut to 1,000 characters; the full view is at https:/);
});

test("links carry the data only when it is short and not personal", () => {
  const small = A.build(view(rows(2)));
  const l = A.links(small, { site: "Example Site", url: URL0 });
  assert.strictEqual(l.length, 4);
  for (const x of l) { assert.strictEqual(x.copyFirst, false); assert.ok(x.href.length <= A.MAX_LINK); assert.ok(x.href.endsWith(encodeURIComponent(small))); }
  const big = A.links(A.build(view(rows(400))), { site: "Example Site", url: URL0, question: "Which plan?" });
  for (const x of big) { assert.strictEqual(x.copyFirst, true); assert.match(decodeURIComponent(x.href), /copied some data from Example Site \(https:\/\/example\.usefulailab\.org\/\?st=TX\).*Which plan\?/); }
  const mine = A.build(view(rows(2)), { includeMine: true });
  for (const x of A.links(mine, { personal: true, site: "Example Site" })) {
    assert.strictEqual(x.copyFirst, true);
    assert.doesNotMatch(decodeURIComponent(x.href), /1,000 kWh|\$120/);
  }
  // all four or none: the longest base decides
  const edge = "a".repeat(A.MAX_LINK - "https://chatgpt.com/?prompt=".length);
  assert.ok(A.links(edge).every((x) => x.copyFirst));
  assert.strictEqual(A.links("x", { short: "Custom" })[0].copyFirst, false);
  assert.match(A.links("x".repeat(9000), { short: "Custom" })[0].href, /q=Custom$/);
});

test("table drops personal columns", () => {
  assert.strictEqual(A.table(["A", { h: "B", mine: true }], [[1, 2]]), "| A |\n|---|\n| 1 |");
  assert.strictEqual(A.table(["A", { h: "B", mine: true }], [[1, ""]], true), "| A | B |\n|---|---|\n| 1 | \u2014 |");
});

const FIELDS = {
  q: { type: "string", max: 10 },
  st: { type: "enum", values: ["TX", "IL", "OH"] },
  all: { type: "bool" },
  page: { type: "int", default: 1, min: 1 },
  show: { type: "list", values: ["a", "b", "c"], param: "s" },
};

test("url-state reads a query, with defaults for missing and invalid values", () => {
  assert.deepStrictEqual(U.read(FIELDS, ""), { q: "", st: "TX", all: false, page: 1, show: [] });
  assert.deepStrictEqual(U.read(FIELDS, "?q=insulin%20pens&st=IL&all=1&page=3&s=a,z,c"), { q: "insulin pe", st: "IL", all: true, page: 3, show: ["a", "c"] });
  assert.deepStrictEqual(U.read(FIELDS, "st=XX&page=0&all=no"), { q: "", st: "TX", all: false, page: 1, show: [] });
  assert.deepStrictEqual(U.read(FIELDS, new URLSearchParams("page=abc")).page, 1);
});

test("url-state writes short queries that round-trip", () => {
  assert.strictEqual(U.query(FIELDS, U.read(FIELDS, "")), "");
  const v = { q: "a b&c", st: "OH", all: true, page: 2, show: ["b", "c"] };
  const q = U.query(FIELDS, v);
  assert.strictEqual(q, "?q=a+b%26c&st=OH&all=1&page=2&s=b%2Cc");
  assert.deepStrictEqual(U.read(FIELDS, q), v);
  assert.strictEqual(U.query(FIELDS, { ...U.read(FIELDS, ""), st: "TX", page: 1 }), "");
  assert.strictEqual(U.url(FIELDS, v, { origin: "https://x.org", pathname: "/p" }), "https://x.org/p" + q);
});

test("url-state sync uses replaceState, or pushState for a new view, and skips no-op writes", () => {
  const calls = [];
  global.location = { pathname: "/", search: "", hash: "" };
  global.history = { replaceState: (s, t, u) => calls.push(["replace", u]), pushState: (s, t, u) => calls.push(["push", u]) };
  try {
    assert.strictEqual(U.sync(FIELDS, U.read(FIELDS, "")), false);
    assert.strictEqual(U.sync(FIELDS, { ...U.read(FIELDS, ""), q: "x" }), true);
    U.sync(FIELDS, { ...U.read(FIELDS, ""), page: 4 }, { push: true });
    assert.deepStrictEqual(calls, [["replace", "/?q=x"], ["push", "/?page=4"]]);
  } finally { delete global.location; delete global.history; }
});
