// Build step (run by build.sh, not published). Writes every page of the site in every language:
//   dist/<page>.html, dist/projects/<slug>.html          English
//   dist/<lang>/<page>.html, dist/<lang>/projects/...    Spanish, French, German
// plus dist/i18n/<lang>.js (the strings the homepage script needs) and dist/sitemap.xml.
//
// Translations live in i18n/<lang>.json: { "<English text>": "<translation>" }. The key is the
// English text itself (inner HTML for page blocks, whitespace collapsed), so when the English
// changes, its old translation stops matching and that piece shows in English until it's
// translated again. `node build-pages.js --missing es` prints what still needs translating.
// `node build-pages.js --strict` (the CI workflow) fails when any text is untranslated, a project lacks "Check it with AI", or a preview is stale.
"use strict";
const fs = require("fs");
const vm = require("vm");
const R = require("./render.js");

const ORIGIN = "https://usefulailab.org";
const LANGS = [
  { code: "en", locale: "en-US", name: "English", short: "EN" },
  { code: "es", locale: "es", name: "Español", short: "ES" },
  { code: "fr", locale: "fr-FR", name: "Français", short: "FR" },
  { code: "de", locale: "de-DE", name: "Deutsch", short: "DE" }
];
const PAGES = [["index.html", "/"], ["principles.html", "/principles"], ["low-cost.html", "/low-cost"], ["terms.html", "/terms"]];

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync("projects.js", "utf8"), sandbox);
const SITE = sandbox.window.SITE || {};
const PROJECTS = sandbox.window.PROJECTS || [];
const AREAS = sandbox.window.AREAS || {};
const esc = R.esc;
const title = SITE.title || "Useful AI Lab";
const norm = (s) => String(s).replace(/\s+/g, " ").trim();

const indexHtml = fs.readFileSync("index.html", "utf8");
const style = indexHtml.match(/<style>[\s\S]*?<\/style>/)[0];
const icon = indexHtml.match(/<link rel="icon" href="[^"]*">/)[0];

const wantMissing = process.argv.indexOf("--missing") >= 0 ? process.argv[process.argv.indexOf("--missing") + 1] : null;
const missing = {};

function dictFor(code) {
  if (code === "en") return {};
  const f = `i18n/${code}.json`;
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
}
// Look a string up and note it if it has no translation.
function lookup(L, s) {
  const k = norm(s);
  if (L.code === "en" || !/[A-Za-z]/.test(k)) return s;
  if (Object.prototype.hasOwnProperty.call(L.dict, k)) return L.dict[k];
  (missing[L.code] = missing[L.code] || new Set()).add(k);
  return s;
}
const urlFor = (L, path) => ORIGIN + (L.code === "en" ? "" : "/" + L.code) + path;

// Translate a page's HTML: its title and description, every h1-h4, p and li, and every element
// marked data-t. Scripts and styles are left alone. Then point links to this site's pages at
// the same language.
function translatePage(html, L) {
  if (L.code !== "en") {
    html = html.split(/(<script[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>)/).map((part, i) => {
      if (i % 2) return part;
      part = part.replace(/(<meta name="description" content=")([^"]*)(")/, (m, a, c, b) => a + esc(lookup(L, c)) + b);
      part = part.replace(/<(\w+)(\s[^>]*\bdata-t\b[^>]*)>([\s\S]*?)<\/\1>/g, (m, tag, attrs, inner) => `<${tag}${attrs}>${lookup(L, inner)}</${tag}>`);
      return part.replace(/<(title|h1|h2|h3|h4|p|li)(\s[^>]*)?>([\s\S]*?)<\/\1>/g, (m, tag, attrs, inner) =>
        /data-t/.test(attrs || "") ? m : `<${tag}${attrs || ""}>${lookup(L, inner)}</${tag}>`);
    }).join("");
    html = html.replace(/href="\/(#projects|(?:principles|low-cost|terms|projects\/[a-z0-9-]+)(?:#[a-z-]+)?)?"/g, (m, p) => `href="/${L.code}/${p || ""}"`);
    html = html.replace('<html lang="en">', `<html lang="${L.code}">`);
  }
  return html.replace(/ data-t(?=[\s>])/g, "");
}

// The language dropdown at the top of every page. It works without the script, which only closes it
// on a click elsewhere or Escape.
const MENU_STYLE = `<style>
  .hright { display: flex; align-items: center; }
  .audit p { margin: 0 0 10px; }
  .audit-buttons { display: flex; flex-wrap: wrap; gap: 8px; }
  .audit-buttons a, .audit-buttons button { display: inline-block; padding: 7px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--card, var(--paper)); color: var(--ink); font: 14px var(--sans); text-decoration: none; cursor: pointer; }
  .audit-buttons a:hover, .audit-buttons button:hover { border-color: var(--accent); }
  .audit details { margin: 4px 0 10px; font-size: 14px; }
  .audit summary { cursor: pointer; color: var(--accent); }
  .audit pre { white-space: pre-wrap; font: 13px/1.5 var(--mono); background: var(--card, var(--paper)); border: 1px solid var(--line); border-radius: 8px; padding: 12px; margin: 8px 0 0; }
  .audit-note { font-size: 13px; color: var(--muted); }
  header.top nav { display: flex; align-items: center; }
  .hlangs { position: relative; margin-left: 16px; flex: none; }
  .hlangs summary { list-style: none; cursor: pointer; display: flex; align-items: center; gap: 5px; padding: 5px 8px; border: 1px solid var(--line); border-radius: 7px; color: var(--muted); font: 12px var(--mono); white-space: nowrap; }
  .hlangs summary::-webkit-details-marker { display: none; }
  .hlangs summary::before { content: ""; width: 12px; height: 12px; border: 1.5px solid currentColor; border-radius: 50%; box-sizing: border-box; background: linear-gradient(currentColor, currentColor) center / 1.5px 100% no-repeat, linear-gradient(currentColor, currentColor) center / 100% 1.5px no-repeat; }
  .hlangs summary::after { content: "\\25BE"; }
  .hlangs summary:hover, .hlangs[open] summary { color: var(--ink); }
  .hlangs .hmenu { position: absolute; right: 0; top: calc(100% + 6px); z-index: 30; min-width: 150px; padding: 6px; background: var(--card, var(--paper)); border: 1px solid var(--line); border-radius: 9px; box-shadow: 0 10px 28px rgba(0,0,0,.22); }
  .hlangs .hmenu a { display: flex; justify-content: space-between; margin: 0; padding: 9px 10px; border-radius: 6px; color: var(--ink); font: 15px var(--sans); text-decoration: none; }
  .hlangs .hmenu a:hover { background: var(--line); }
  .hlangs .hmenu a[aria-current] { font-weight: 600; }
  .hlangs .hmenu a[aria-current]::after { content: "\\2713"; color: var(--accent); }
  @media (max-width: 640px) { .hlangs { margin-left: 14px; } .hright .back { display: none; } header.top .mark { white-space: nowrap; } }
</style>`;
const MENU_SCRIPT = `<script>(function () {
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".copy-prompt"); if (!b) return;
    var pre = b.closest(".audit").querySelector("pre"), label = b.textContent;
    var done = function () { b.textContent = b.getAttribute("data-done"); setTimeout(function () { b.textContent = label; }, 2000); };
    var show = function () { pre.parentNode.open = true; var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); };
    if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done, show); else show();
  });
  var d = document.querySelector(".hlangs"); if (!d) return;
  document.addEventListener("click", function (e) { if (d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && d.open) { d.open = false; d.querySelector("summary").focus(); } });
})();</script>`;

// Canonical address, the same page in every language, and the language switches.
function addLanguages(html, L, path) {
  const alts = LANGS.map((o) => `<link rel="alternate" hreflang="${o.code}" href="${urlFor(o, path)}">`).join("\n") +
    `\n<link rel="alternate" hreflang="x-default" href="${urlFor(LANGS[0], path)}">`;
  html = html.replace(/<link rel="canonical"[^>]*>\n?/, "");
  html = html.replace("</head>", `<link rel="canonical" href="${urlFor(L, path)}">\n${alts}\n</head>`);
  const link = (o, label) => `<a href="${urlFor(o, path).slice(ORIGIN.length)}" hreflang="${o.code}" lang="${o.code}"${o.code === L.code ? ' aria-current="true"' : ""}>${label}</a>`;
  const note = L.code === "en" ? "" :
    `<span>${esc(lookup(L, "Translated from English with AI."))} <a href="${esc((SITE.sourceUrl || "") + "/issues/new?title=" + encodeURIComponent("Translation mistake (" + L.code + "): " + path))}">${esc(lookup(L, "Report a translation mistake"))}</a></span>`;
  html = html.replace("<!--langs-->", `<div class="wrap langs">${LANGS.map((o) => link(o, o.name)).join(" ")}${note ? " " + note : ""}</div>`);
  html = html.replace("<!--langs-header-->",
    `<details class="hlangs"><summary aria-label="${esc(lookup(L, "Language"))}: ${L.name}"><span aria-hidden="true">${L.short}</span></summary>` +
    `<div class="hmenu">${LANGS.map((o) => link(o, o.name)).join("")}</div></details>`);
  html = html.replace("</head>", `${MENU_STYLE}\n</head>`).replace("</body>", `${MENU_SCRIPT}\n</body>`);
  const notice = L.code === "en" ? "" :
    `<p class="notice">${esc(lookup(L, "This is a translation, for convenience. If it differs from the English version, the English version applies."))} <a href="/terms">${esc(lookup(L, "Read the English version"))}</a></p>`;
  return html.replace("<!--translation-notice-->", notice);
}

// Link previews (what a chat app shows when someone sends a link). The images are made by
// make-previews.js, which needs Chrome, so they're kept in the repo under previews/ rather than
// made here. previews/manifest.json records the text each image shows; an image whose text no
// longer matches the page isn't used (the site's own image is used instead) until it's remade.
const LOCALES = { en: "en_US", es: "es_LA", fr: "fr_FR", de: "de_DE" };
const manifest = fs.existsSync("previews/manifest.json") ? JSON.parse(fs.readFileSync("previews/manifest.json", "utf8")) : {};
const previewSpecs = [];
const stale = new Set();
function preview(L, key, heading, text) {
  const file = `${L.code}/${key}.png`;
  const spec = { file, lang: L.code, heading: norm(heading), text: norm(text) };
  previewSpecs.push(spec);
  const ok = (f, sp) => manifest[f] && manifest[f].heading === sp.heading && manifest[f].text === sp.text && fs.existsSync("previews/" + f);
  if (ok(file, spec)) return { url: `${ORIGIN}/previews/${file}`, alt: spec.heading };
  stale.add(file);
  const site = previewSpecs.find((x) => x.file === `${L.code}/site.png`);
  return site && ok(site.file, site) ? { url: `${ORIGIN}/previews/${site.file}`, alt: site.heading } : null;
}
function addShareTags(html, L, path, img) {
  const unent = (x) => x.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const pageTitle = unent((html.match(/<title>([\s\S]*?)<\/title>/) || [, title])[1]);
  const desc = unent((html.match(/<meta name="description" content="([^"]*)"/) || [, ""])[1]);
  html = html.replace(/<meta (property="og:|name="twitter:)[^>]*>\n?/g, "");
  const tags = [
    ["property", "og:type", "website"], ["property", "og:site_name", title], ["property", "og:title", pageTitle],
    ["property", "og:description", desc], ["property", "og:url", urlFor(L, path)], ["property", "og:locale", LOCALES[L.code]]
  ].concat(LANGS.filter((o) => o.code !== L.code).map((o) => ["property", "og:locale:alternate", LOCALES[o.code]]))
    .concat(img ? [["property", "og:image", img.url], ["property", "og:image:width", "1200"], ["property", "og:image:height", "630"],
      ["property", "og:image:alt", img.alt], ["name", "twitter:card", "summary_large_image"]] : [["name", "twitter:card", "summary"]]);
  return html.replace("</head>", tags.map(([a, k, v]) => `<meta ${a}="${k}" content="${esc(v)}">`).join("\n") + "\n</head>");
}

function write(file, html) {
  fs.mkdirSync(file.replace(/\/[^/]+$/, ""), { recursive: true });
  fs.writeFileSync(file, html);
}

const sitemap = [];
// <lastmod> for the sitemap: a project's "updated" date; a site page's last commit date (the homepage also counts
// the newest project), falling back to the newest project date where git history isn't available.
const newestProject = PROJECTS.map((p) => p.updated || "").sort().pop() || new Date().toISOString().slice(0, 10);
const pageDate = (file) => {
  let d = "";
  try { d = require("child_process").execSync(`git log -1 --format=%cs -- "${file}"`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch (e) {}
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return newestProject;
  return file === "index.html" && newestProject > d ? newestProject : d;
};
for (const lang of LANGS) {
  const L = Object.assign({}, lang, { dict: dictFor(lang.code), base: lang.code === "en" ? "" : "/" + lang.code });
  const dir = "dist" + L.base;

  // The strings the homepage script shows, for dist/i18n/<lang>.js.
  const used = new Set();
  R.setLang(L.code, L.locale, L.base, L.dict, (s) => used.add(norm(s)));
  for (const p of PROJECTS) { R.cardHtml(p, AREAS); R.searchText(p, AREAS); }
  R.UI.concat(R.NEEDS.map((n) => n.label), Object.values(AREAS), [SITE.mission]).forEach((s) => R.t(s));
  for (const k of used) lookup(L, k);
  if (L.code !== "en") {
    const dict = {};
    for (const k of used) if (Object.prototype.hasOwnProperty.call(L.dict, k)) dict[k] = L.dict[k];
    write(`dist/i18n/${L.code}.js`, `window.I18N = ${JSON.stringify({ code: L.code, locale: L.locale, base: L.base, dict })};\n`);
  }

  // Site pages.
  const sitePreview = preview(L, "site", lookup(L, SITE.mission || "Making AI useful for as many people as possible."), lookup(L, "Free tools, made in the open"));
  for (const [file, path] of PAGES) {
    let html = translatePage(fs.readFileSync(file, "utf8"), L);
    if (file === "index.html" && L.code !== "en") html = html.replace('<script src="/render.js"></script>', `<script src="/i18n/${L.code}.js"></script>\n<script src="/render.js"></script>`);
    if (file === "principles.html") {
      R.setLang(L.code, L.locale, L.base, L.dict, (s) => lookup(L, s));
      const repos = [SITE.sourceUrl].concat(...PROJECTS.map((p) => (p.links || []).map((l) => l.url)))
        .filter((u, i, a) => /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(u || "") && a.indexOf(u) === i);
      const prompt = [R.fill("Please audit Useful AI Lab (usefulailab.org) and its projects against the principles it publishes at {url}", { url: urlFor(L, "/principles") }),
        R.t("Its code:") + " " + repos.join(" "), "", R.auditQuestions()].join("\n");
      html = html.replace("<!--audit-->", R.auditHtml(prompt, R.t("Hold us to these. Ask an AI to read the code of this site and every project, and check each principle."), "h2"));
    }
    write(`${dir}/${file}`, addShareTags(addLanguages(html, L, path), L, path, sitePreview));
    sitemap.push([urlFor(L, path), pageDate(file)]);
  }

  // One page per project.
  R.setLang(L.code, L.locale, L.base, L.dict, (s) => lookup(L, s));
  const seen = new Set();
  for (const p of PROJECTS) {
    if (!/^[a-z0-9-]+$/.test(p.slug || "") || seen.has(p.slug)) throw new Error(`Bad or repeated slug: ${p.slug}`);
    seen.add(p.slug);
    // Lab rule 38: every project shows when it was last updated.
    if (!/^\d{4}-\d\d-\d\d$/.test(p.updated || "")) throw new Error(`${p.slug} needs an updated date (YYYY-MM-DD): lab rule 38`);
    // Lab rule 36: every project tries to answer a question, and says how far it has got.
    if (!/\?$/.test(p.question || "") || !p.answer) throw new Error(`${p.slug} needs a question (ending in "?") and an answer so far: lab rule 36`);
    const path = `/projects/${p.slug}`;
    const desc = R.t(p.tagline || "");
    const link = (id, url, label) => (R.safeUrl(url) ? `<a id="${id}" href="${esc(url)}" data-t>${label}</a>` : "");
    let html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!--title-->
${icon}
${style}
</head>
<body>
<header class="top">
  <div class="wrap">
    <a class="mark" href="/"><span class="dot"></span><span>${esc(title)}</span></a>
    <nav>
      <a href="/#projects" data-t>Projects</a>
      <a id="principlesLink" href="/principles" data-t>Principles</a>
      ${link("suggestLink", SITE.suggestUrl, "Suggest an idea")}
      ${link("addLink", SITE.addProjectUrl, "Add your project")}
      <!--langs-header-->
    </nav>
  </div>
</header>

<article id="page" class="wrap" aria-labelledby="dTitle">
<a class="back" href="/#projects" data-t>&larr; All projects</a>
<!--detail-->
</article>

<footer>
  <div class="wrap">
    <span data-t>This site has no cookies, no tracking and no ads.</span>
    <span class="flinks">${link("suggestLink2", SITE.suggestUrl, "Suggest an idea")} <a href="/terms" data-t>Terms of use</a> <a href="/terms#contact" data-t>Contact</a> ${link("sourceLink", SITE.sourceUrl, "Source code")}</span>
  </div>
  <!--langs-->
</footer>
</body>
</html>
`;
    html = translatePage(html, L);   // before the project goes in: its text is translated by render.js
    html = html.replace("<!--title-->", `<title>${esc(p.name)} · ${esc(title)}</title>\n<meta name="description" content="${esc(desc)}">`);
    const detail = R.detailHtml(p, SITE).replace(/<h2 id="dTitle">([\s\S]*?)<\/h2>/, '<h1 id="dTitle">$1</h1>');
    const img = preview(L, p.slug, p.name, desc);
    write(`${dir}${path}.html`, addShareTags(addLanguages(html.replace("<!--detail-->", detail), L, path), L, path, img));
    sitemap.push([urlFor(L, path), p.updated || newestProject]);
  }
}

fs.writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`).join("\n")}
</urlset>
`);

if (process.argv.indexOf("--preview-specs") >= 0) {
  process.stdout.write(JSON.stringify(previewSpecs, null, 1) + "\n");
} else if (wantMissing) {
  const out = {};
  for (const k of [...(missing[wantMissing] || [])]) out[k] = "";
  process.stdout.write(JSON.stringify(out, null, 1) + "\n");
} else {
  const counts = LANGS.slice(1).map((l) => `${l.code}: ${(missing[l.code] || new Set()).size} untranslated`).join(", ");
  console.log(`Built ${PAGES.length + PROJECTS.length} pages in ${LANGS.length} languages and the sitemap (${counts}).`);
  const noAudit = PROJECTS.filter((p) => p.status !== "idea" && !R.auditPrompt(p)).map((p) => p.name);
  if (noAudit.length) console.log(`No "Check it with AI" section (it needs a public GitHub repo in links): ${noAudit.join(", ")}.`);
  if (stale.size) console.log(`${stale.size} link preview images are missing or out of date; the site's image is used for those. Run node make-previews.js to remake them.`);
  // --strict (CI): the same problems fail the run, so a push that leaves text untranslated or a preview stale gets flagged.
  const untranslated = LANGS.slice(1).some((l) => (missing[l.code] || new Set()).size);
  if (process.argv.indexOf("--strict") >= 0 && (untranslated || noAudit.length || stale.size)) {
    console.error("Failing (--strict): fix what is listed above. CLAUDE.md says how.");
    process.exitCode = 1;
  }
}
