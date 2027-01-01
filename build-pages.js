// Build step (run by build.sh): renders every page and project in all languages plus dist/i18n/*.js and dist/sitemap.xml.
// Flags: --missing <lang>, --preview-specs, --strict (CI).
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");
const R = require("./render.js");

const ORIGIN = "https://usefulailab.org";
const LANGS = [
  { code: "en", locale: "en-US", name: "English", short: "EN" },
  { code: "es", locale: "es", name: "Español", short: "ES" },
  { code: "fr", locale: "fr-FR", name: "Français", short: "FR" },
  { code: "de", locale: "de-DE", name: "Deutsch", short: "DE" }
];
const PAGES = [["index.html", "/"], ["principles.html", "/principles"], ["low-cost.html", "/low-cost"], ["terms.html", "/terms"]];
const LOCALES = { en: "en_US", es: "es_LA", fr: "fr_FR", de: "de_DE" };
const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync("projects.js", "utf8"), sandbox);
const { SITE = {}, PROJECTS = [], AREAS = {} } = sandbox.window;
const { esc } = R;
const title = SITE.title || "Useful AI Lab";
const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const unent = (x) => x.replace(/&(amp|lt|gt|quot|#39);/g, (m) => ENTITIES[m]);
const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

const indexHtml = fs.readFileSync("index.html", "utf8");
const style = indexHtml.match(/<style>[\s\S]*?<\/style>/)[0];
const icon = indexHtml.match(/<link rel="icon" href="[^"]*">/)[0];

const flag = (f) => process.argv.includes(f);
const arg = (f) => { const i = process.argv.indexOf(f); return i >= 0 ? process.argv[i + 1] : null; };
const wantMissing = arg("--missing");
const missing = {};
const dictFor = (c) => (c !== "en" && fs.existsSync(`i18n/${c}.json`) ? JSON.parse(fs.readFileSync(`i18n/${c}.json`, "utf8")) : {});
const urlFor = (L, p) => ORIGIN + (L.code === "en" ? "" : "/" + L.code) + p;
const write = (file, html) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html); };

function lookup(L, s) {
  const k = norm(s);
  if (L.code === "en" || !/[A-Za-z]/.test(k)) return s;
  if (hasOwn(L.dict, k)) return L.dict[k];
  (missing[L.code] = missing[L.code] || new Set()).add(k);
  return s;
}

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

const PROSE_STYLE = `<style>
  :root { --paper: #f6f4ee; --ink: #1b1b18; --muted: #5f5d55; --line: #dedad0; --accent: #2f6b3a; --serif: ui-serif, "Iowan Old Style", "Palatino Linotype", Georgia, serif; --sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace; }
  @media (prefers-color-scheme: dark) { :root { --paper: #141412; --ink: #ecebe5; --muted: #a3a197; --line: #33322d; --accent: #7cc28a; } }
  * { box-sizing: border-box; } html { -webkit-text-size-adjust: 100%; }
  body { margin: 0; background: var(--paper); color: var(--ink); font: 16px/1.6 var(--sans); }
  a { color: var(--accent); } .wrap { max-width: 720px; margin: 0 auto; padding: 0 24px; }
  header.top { border-bottom: 1px solid var(--line); }
  header.top .wrap { max-width: 1080px; display: flex; align-items: center; justify-content: space-between; height: 60px; }
  .mark { display: flex; align-items: center; gap: 10px; font: 600 17px var(--serif); color: var(--ink); text-decoration: none; }
  .dot { width: 18px; height: 18px; border-radius: 5px; background: var(--accent); position: relative; }
  .dot::after { content: ""; position: absolute; inset: 5px; border-radius: 50%; background: var(--paper); }
  .back { color: var(--muted); text-decoration: none; font-size: 14px; }
  main { padding: 48px 0 64px; }
  h1 { font: 400 40px/1.15 var(--serif); margin: 0 0 8px; letter-spacing: -.01em; }
  h2 { font: 400 22px var(--serif); margin: 36px 0 8px; }
  p, li { color: var(--ink); } .lede { font-size: 18px; color: var(--muted); }
  .n { font: 12px var(--mono); color: var(--accent); margin: 36px 0 0; } .n + h2 { margin-top: 4px; }
  .next { margin-top: 40px; } .why { color: var(--muted); }
  .langs { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px 18px; }
  .langs a { color: var(--muted); } .langs a[aria-current] { color: var(--ink); text-decoration: none; font-weight: 600; }
  footer { border-top: 1px solid var(--line); padding: 28px 0 48px; color: var(--muted); font-size: 14px; }
  @media (max-width: 640px) { .wrap { padding: 0 18px; } h1 { font-size: 32px; } main { padding-top: 32px; } }
</style>`;

const MENU_STYLE = `<style>
  .hright, header.top nav { display: flex; align-items: center; }
  .audit p { margin: 0 0 10px; } .audit-buttons { display: flex; flex-wrap: wrap; gap: 8px; }
  .audit-buttons a, .audit-buttons button { display: inline-block; padding: 7px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--card, var(--paper)); color: var(--ink); font: 14px var(--sans); text-decoration: none; cursor: pointer; }
  .audit-buttons a:hover, .audit-buttons button:hover { border-color: var(--accent); }
  .audit details { margin: 4px 0 10px; font-size: 14px; } .audit summary { cursor: pointer; color: var(--accent); }
  .audit pre { white-space: pre-wrap; font: 13px/1.5 var(--mono); background: var(--card, var(--paper)); border: 1px solid var(--line); border-radius: 8px; padding: 12px; margin: 8px 0 0; }
  .audit-note { font-size: 13px; color: var(--muted); }
  .hlangs { position: relative; margin-left: 16px; flex: none; }
  .hlangs summary { list-style: none; cursor: pointer; display: flex; align-items: center; gap: 5px; padding: 5px 8px; border: 1px solid var(--line); border-radius: 7px; color: var(--muted); font: 12px var(--mono); white-space: nowrap; }
  .hlangs summary::-webkit-details-marker { display: none; }
  .hlangs summary::before { content: ""; width: 12px; height: 12px; border: 1.5px solid currentColor; border-radius: 50%; box-sizing: border-box; background: linear-gradient(currentColor, currentColor) center / 1.5px 100% no-repeat, linear-gradient(currentColor, currentColor) center / 100% 1.5px no-repeat; }
  .hlangs summary::after { content: "\\25BE"; } .hlangs summary:hover, .hlangs[open] summary { color: var(--ink); }
  .hlangs .hmenu { position: absolute; right: 0; top: calc(100% + 6px); z-index: 30; min-width: 150px; padding: 6px; background: var(--card, var(--paper)); border: 1px solid var(--line); border-radius: 9px; box-shadow: 0 10px 28px rgba(0,0,0,.22); }
  .hlangs .hmenu a { display: flex; justify-content: space-between; margin: 0; padding: 9px 10px; border-radius: 6px; color: var(--ink); font: 15px var(--sans); text-decoration: none; }
  .hlangs .hmenu a:hover { background: var(--line); } .hlangs .hmenu a[aria-current] { font-weight: 600; }
  .hlangs .hmenu a[aria-current]::after { content: "\\2713"; color: var(--accent); }
  @media (max-width: 640px) { .hlangs { margin-left: 14px; } .hright .back { display: none; } header.top .mark { white-space: nowrap; } }
</style>`;

const MENU_SCRIPT = `<script>(function () {
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".copy-prompt"); if (!b) return;
    const pre = b.closest(".audit").querySelector("pre"), label = b.dataset.label || (b.dataset.label = b.textContent);
    const done = () => { clearTimeout(b._t); b.textContent = b.getAttribute("data-done"); b._t = setTimeout(() => { b.textContent = label; }, 2000); };
    const show = () => { pre.parentNode.open = true; const r = document.createRange(), s = getSelection(); r.selectNodeContents(pre); s.removeAllRanges(); s.addRange(r); };
    if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(done, show); else show();
  });
  const d = document.querySelector(".hlangs"); if (!d) return;
  document.addEventListener("click", (e) => { if (d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && d.open) { d.open = false; d.querySelector("summary").focus(); } });
})();</script>`;

function addLanguages(html, L, p) {
  const alts = LANGS.map((o) => `<link rel="alternate" hreflang="${o.code}" href="${urlFor(o, p)}">`).join("\n") +
    `\n<link rel="alternate" hreflang="x-default" href="${urlFor(LANGS[0], p)}">`;
  const link = (o) => `<a href="${urlFor(o, p).slice(ORIGIN.length)}" hreflang="${o.code}" lang="${o.code}"${o.code === L.code ? ' aria-current="true"' : ""}>${o.name}</a>`;
  const note = L.code === "en" ? "" :
    ` <span>${esc(lookup(L, "Translated from English with AI."))} <a href="${esc((SITE.sourceUrl || "") + "/issues/new?title=" + encodeURIComponent(`Translation mistake (${L.code}): ${p}`))}">${esc(lookup(L, "Report a translation mistake"))}</a></span>`;
  const notice = L.code === "en" ? "" :
    `<p class="notice">${esc(lookup(L, "This is a translation, for convenience. If it differs from the English version, the English version applies."))} <a href="/terms">${esc(lookup(L, "Read the English version"))}</a></p>`;
  return html.replace(/<link rel="canonical"[^>]*>\n?/, "")
    .replace("</head>", `<link rel="canonical" href="${urlFor(L, p)}">\n${alts}\n${MENU_STYLE}\n</head>`)
    .replace("<!--langs-->", `<div class="wrap langs">${LANGS.map(link).join(" ")}${note}</div>`)
    .replace("<!--langs-header-->", `<details class="hlangs"><summary aria-label="${esc(lookup(L, "Language"))}: ${L.name}"><span aria-hidden="true">${L.short}</span></summary><div class="hmenu">${LANGS.map(link).join("")}</div></details>`)
    .replace("</body>", `${MENU_SCRIPT}\n</body>`)
    .replace("<!--translation-notice-->", notice);
}

const manifest = fs.existsSync("previews/manifest.json") ? JSON.parse(fs.readFileSync("previews/manifest.json", "utf8")) : {};
const previewSpecs = [], stale = new Set();
const previewOk = (f, sp) => manifest[f] && manifest[f].heading === sp.heading && manifest[f].text === sp.text && fs.existsSync("previews/" + f);
function preview(L, key, heading, text) {
  const file = `${L.code}/${key}.png`, spec = { file, lang: L.code, heading: norm(heading), text: norm(text) };
  previewSpecs.push(spec);
  if (previewOk(file, spec)) return { url: `${ORIGIN}/previews/${file}`, alt: spec.heading };
  stale.add(file);
  const site = previewSpecs.find((x) => x.file === `${L.code}/site.png`);
  return site && previewOk(site.file, site) ? { url: `${ORIGIN}/previews/${site.file}`, alt: site.heading } : null;
}

function addShareTags(html, L, p, img) {
  const pageTitle = unent((html.match(/<title>([\s\S]*?)<\/title>/) || [, title])[1]);
  const desc = unent((html.match(/<meta name="description" content="([^"]*)"/) || [, ""])[1]);
  const tags = [
    ["property", "og:type", "website"], ["property", "og:site_name", title], ["property", "og:title", pageTitle],
    ["property", "og:description", desc], ["property", "og:url", urlFor(L, p)], ["property", "og:locale", LOCALES[L.code]],
    ...LANGS.filter((o) => o.code !== L.code).map((o) => ["property", "og:locale:alternate", LOCALES[o.code]]),
    ...(img ? [["property", "og:image", img.url], ["property", "og:image:width", "1200"], ["property", "og:image:height", "630"],
      ["property", "og:image:alt", img.alt], ["name", "twitter:card", "summary_large_image"]] : [["name", "twitter:card", "summary"]])
  ];
  return html.replace(/<meta (property="og:|name="twitter:)[^>]*>\n?/g, "")
    .replace("</head>", tags.map(([a, k, v]) => `<meta ${a}="${k}" content="${esc(v)}">`).join("\n") + "\n</head>");
}

const seenSlugs = new Set();
for (const p of PROJECTS) {
  if (!/^[a-z0-9-]+$/.test(p.slug || "") || seenSlugs.has(p.slug)) throw new Error(`Bad or repeated slug: ${p.slug}`);
  seenSlugs.add(p.slug);
  if (!/^\d{4}-\d\d-\d\d$/.test(p.updated || "")) throw new Error(`${p.slug} needs an updated date (YYYY-MM-DD): lab rule 38`);
  if (!/\?$/.test(p.question || "") || !p.answer) throw new Error(`${p.slug} needs a question (ending in "?") and an answer so far: lab rule 36`);
}

const newestProject = PROJECTS.map((p) => p.updated).sort().pop() || new Date().toISOString().slice(0, 10);
const pageDates = new Map(PAGES.map(([file]) => {
  let d = "";
  try { d = execFileSync("git", ["log", "-1", "--format=%cs", "--", file], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch {}
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return [file, newestProject];
  return [file, file === "index.html" && newestProject > d ? newestProject : d];
}));

const LAB_REPOS = [...new Set([SITE.sourceUrl].filter((u) => /^https:\/\/github\.com\/dcreey\/[\w.-]+\/?$/.test(u || ""))
  .concat(...PROJECTS.filter((p) => !p.credit).flatMap((p) => R.repoUrls(p)).filter((u) => /^https:\/\/github\.com\/dcreey\//.test(u))))];

const principlesAuditHtml = (L) => R.auditHtml(
  [R.fill("Please audit Useful AI Lab (usefulailab.org) and its projects against the principles it publishes at {url}", { url: urlFor(L, "/principles") }),
    `${R.t("Its code:")} ${LAB_REPOS.join(" ")}`, "", R.auditQuestions()].join("\n"),
  R.t("Hold us to these. Ask an AI to read the code of this site and every project, and check each principle."), "h2"
);

function projectPageHtml(p, L, desc) {
  const link = (id, url, label) => (R.safeUrl(url) ? `<a id="${id}" href="${esc(url)}" data-t>${label}</a>` : "");
  const shell = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<!--title-->\n${icon}\n${style}\n</head>\n<body>\n` +
    `<header class="top"><div class="wrap"><a class="mark" href="/"><span class="dot"></span><span>${esc(title)}</span></a><nav><a href="/#projects" data-t>Projects</a> <a id="principlesLink" href="/principles" data-t>Principles</a> ${link("suggestLink", SITE.suggestUrl, "Suggest an idea")} ${link("addLink", SITE.addProjectUrl, "Add your project")}<!--langs-header--></nav></div></header>\n` +
    `<article id="page" class="wrap" aria-labelledby="dTitle"><a class="back" href="/#projects" data-t>&larr; All projects</a>\n<!--detail-->\n</article>\n` +
    `<footer><div class="wrap"><span data-t>This site has no cookies, no tracking and no ads.</span><span class="flinks">${link("suggestLink2", SITE.suggestUrl, "Suggest an idea")} <a href="/terms" data-t>Terms of use</a> <a href="/terms#contact" data-t>Contact</a> ${link("sourceLink", SITE.sourceUrl, "Source code")}</span></div><!--langs--></footer>\n</body>\n</html>\n`;
  // Translate shell before inserting project detail (already translated by render.js).
  return translatePage(shell, L)
    .replace("<!--title-->", `<title>${esc(p.name)} · ${esc(title)}</title>\n<meta name="description" content="${esc(desc)}">`)
    .replace("<!--detail-->", R.detailHtml(p, SITE).replace(/<h2 id="dTitle">([\s\S]*?)<\/h2>/, '<h1 id="dTitle">$1</h1>'));
}

const sitemap = [];
for (const lang of LANGS) {
  const L = { ...lang, dict: dictFor(lang.code), base: lang.code === "en" ? "" : "/" + lang.code };
  const dir = "dist" + L.base, used = new Set();

  R.setLang(L.code, L.locale, L.base, L.dict, (s) => used.add(norm(s)));
  for (const p of PROJECTS) { R.cardHtml(p, AREAS); R.searchText(p, AREAS); }
  R.UI.concat(R.NEEDS.map((n) => n.label), Object.values(AREAS), [SITE.mission]).forEach((s) => R.t(s));
  for (const k of used) lookup(L, k);
  if (L.code !== "en") {
    const dict = Object.fromEntries([...used].filter((k) => hasOwn(L.dict, k)).map((k) => [k, L.dict[k]]));
    write(`dist/i18n/${L.code}.js`, `window.I18N = ${JSON.stringify({ code: L.code, locale: L.locale, base: L.base, dict })};\n`);
  }

  const sitePreview = preview(L, "site", lookup(L, SITE.mission || "Making AI useful for as many people as possible."), lookup(L, "Free tools, made in the open"));
  R.setLang(L.code, L.locale, L.base, L.dict, (s) => lookup(L, s));
  for (const [file, pagePath] of PAGES) {
    let html = fs.readFileSync(file, "utf8").replace("<!--prose-style-->", `${icon}\n${PROSE_STYLE}`);
    html = translatePage(html, L);
    if (file === "index.html" && L.code !== "en") html = html.replace('<script src="/render.js"></script>', `<script src="/i18n/${L.code}.js"></script>\n<script src="/render.js"></script>`);
    if (file === "principles.html") html = html.replace("<!--audit-->", principlesAuditHtml(L));
    write(`${dir}/${file}`, addShareTags(addLanguages(html, L, pagePath), L, pagePath, sitePreview));
    sitemap.push([urlFor(L, pagePath), pageDates.get(file)]);
  }

  for (const p of PROJECTS) {
    const pagePath = `/projects/${p.slug}`, desc = R.t(p.tagline || "");
    const html = projectPageHtml(p, L, desc);
    write(`${dir}${pagePath}.html`, addShareTags(addLanguages(html, L, pagePath), L, pagePath, preview(L, p.slug, p.name, desc)));
    sitemap.push([urlFor(L, pagePath), p.updated]);
  }
}

fs.writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map(([u, d]) => `  <url><loc>${esc(u)}</loc><lastmod>${d}</lastmod></url>`).join("\n")}\n</urlset>\n`);

if (flag("--preview-specs")) {
  process.stdout.write(JSON.stringify(previewSpecs, null, 1) + "\n");
} else if (wantMissing) {
  process.stdout.write(JSON.stringify(Object.fromEntries([...(missing[wantMissing] || [])].map((k) => [k, ""])), null, 1) + "\n");
} else {
  const counts = LANGS.slice(1).map((l) => `${l.code}: ${(missing[l.code] || new Set()).size} untranslated`).join(", ");
  console.log(`Built ${PAGES.length + PROJECTS.length} pages in ${LANGS.length} languages and the sitemap (${counts}).`);
  const noAudit = PROJECTS.filter((p) => p.status !== "idea" && !R.auditPrompt(p)).map((p) => p.name);
  if (noAudit.length) console.log(`No "Check it with AI" section (it needs a public GitHub repo in links): ${noAudit.join(", ")}.`);
  if (stale.size) console.log(`${stale.size} link preview images are missing or out of date; the site's image is used for those. Run node make-previews.js to remake them.`);
  const untranslated = LANGS.slice(1).some((l) => (missing[l.code] || new Set()).size);
  if (flag("--strict") && (untranslated || noAudit.length || stale.size)) {
    console.error("Failing (--strict): fix what is listed above. CLAUDE.md says how.");
    process.exitCode = 1;
  }
}
