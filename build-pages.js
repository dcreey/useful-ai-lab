// Build step (run by build.sh, not published). Writes every page of the site in every language:
//   dist/<page>.html, dist/projects/<slug>.html          English
//   dist/<lang>/<page>.html, dist/<lang>/projects/...    Spanish, French, German
// plus dist/i18n/<lang>.js (the strings the homepage script needs) and dist/sitemap.xml.
//
// Translations live in i18n/<lang>.json: { "<English text>": "<translation>" }. The key is the
// English text itself (inner HTML for page blocks, whitespace collapsed), so when the English
// changes, its old translation stops matching and that piece shows in English until it's
// translated again. `node build-pages.js --missing es` prints what still needs translating.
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
    html = html.replace(/href="\/(#projects|principles|low-cost|terms|projects\/[a-z0-9-]+)?"/g, (m, p) => `href="/${L.code}/${p || ""}"`);
    html = html.replace('<html lang="en">', `<html lang="${L.code}">`);
  }
  return html.replace(/ data-t(?=[\s>])/g, "");
}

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
  html = html.replace("<!--langs-header-->", `<span class="hlangs">${LANGS.map((o) => link(o, o.short)).join("")}</span>`);
  const notice = L.code === "en" ? "" :
    `<p class="notice">${esc(lookup(L, "This is a translation, for convenience. If it differs from the English version, the English version applies."))} <a href="/terms">${esc(lookup(L, "Read the English version"))}</a></p>`;
  return html.replace("<!--translation-notice-->", notice);
}

function write(file, html) {
  fs.mkdirSync(file.replace(/\/[^/]+$/, ""), { recursive: true });
  fs.writeFileSync(file, html);
}

const sitemap = [];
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
  for (const [file, path] of PAGES) {
    let html = translatePage(fs.readFileSync(file, "utf8"), L);
    if (file === "index.html" && L.code !== "en") html = html.replace('<script src="/render.js"></script>', `<script src="/i18n/${L.code}.js"></script>\n<script src="/render.js"></script>`);
    write(`${dir}/${file}`, addLanguages(html, L, path));
    sitemap.push(urlFor(L, path));
  }

  // One page per project.
  R.setLang(L.code, L.locale, L.base, L.dict, (s) => lookup(L, s));
  const seen = new Set();
  for (const p of PROJECTS) {
    if (!/^[a-z0-9-]+$/.test(p.slug || "") || seen.has(p.slug)) throw new Error(`Bad or repeated slug: ${p.slug}`);
    seen.add(p.slug);
    const path = `/projects/${p.slug}`;
    const desc = R.t(p.tagline || "");
    const link = (id, url, label) => (R.safeUrl(url) ? `<a id="${id}" href="${esc(url)}" data-t>${label}</a>` : "");
    let html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!--title-->
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(title)}">
<meta property="og:title" content="${esc(p.name)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${urlFor(L, path)}">
<meta name="twitter:card" content="summary">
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
    <span class="flinks"><a href="/terms" data-t>Terms of use</a> ${link("sourceLink", SITE.sourceUrl, "Source code")}</span>
  </div>
  <!--langs-->
</footer>
</body>
</html>
`;
    html = translatePage(html, L);   // before the project goes in: its text is translated by render.js
    html = html.replace("<!--title-->", `<title>${esc(p.name)} · ${esc(title)}</title>\n<meta name="description" content="${esc(desc)}">`);
    const detail = R.detailHtml(p, SITE).replace(/<h2 id="dTitle">([\s\S]*?)<\/h2>/, '<h1 id="dTitle">$1</h1>');
    write(`${dir}${path}.html`, addLanguages(html.replace("<!--detail-->", detail), L, path));
    sitemap.push(urlFor(L, path));
  }
}

fs.writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}
</urlset>
`);

if (wantMissing) {
  const out = {};
  for (const k of [...(missing[wantMissing] || [])]) out[k] = "";
  process.stdout.write(JSON.stringify(out, null, 1) + "\n");
} else {
  const counts = LANGS.slice(1).map((l) => `${l.code}: ${(missing[l.code] || new Set()).size} untranslated`).join(", ");
  console.log(`Built ${PAGES.length + PROJECTS.length} pages in ${LANGS.length} languages and the sitemap (${counts}).`);
}
