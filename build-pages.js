// Build step (run by build.sh, not published): writes one page per project to
// dist/projects/<slug>.html, and dist/sitemap.xml. Each page is plain HTML that works
// without JavaScript, so search engines and link previews see the whole project.
"use strict";
const fs = require("fs");
const vm = require("vm");
const R = require("./render.js");

const ORIGIN = "https://usefulailab.org";
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync("projects.js", "utf8"), sandbox);
const SITE = sandbox.window.SITE || {};
const PROJECTS = sandbox.window.PROJECTS || [];
const esc = R.esc;

const index = fs.readFileSync("index.html", "utf8");
const style = index.match(/<style>[\s\S]*?<\/style>/)[0];
const icon = index.match(/<link rel="icon" href="[^"]*">/)[0];
const title = SITE.title || "Useful AI Lab";

function link(id, url, label) {
  const u = R.safeUrl(url);
  return u ? `<a id="${id}" href="${esc(u)}">${label}</a>` : "";
}

const seen = new Set();
fs.mkdirSync("dist/projects", { recursive: true });
for (const p of PROJECTS) {
  if (!/^[a-z0-9-]+$/.test(p.slug || "") || seen.has(p.slug)) throw new Error(`Bad or repeated slug: ${p.slug}`);
  seen.add(p.slug);
  const url = `${ORIGIN}/projects/${p.slug}`;
  const desc = p.tagline || "";
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.name)} · ${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(title)}">
<meta property="og:title" content="${esc(p.name)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
${icon}
${style}
</head>
<body>
<header class="top">
  <div class="wrap">
    <a class="mark" href="/"><span class="dot"></span><span>${esc(title)}</span></a>
    <nav>
      <a href="/#projects">Projects</a>
      <a id="principlesLink" href="/principles">Principles</a>
      ${link("suggestLink", SITE.suggestUrl, "Suggest an idea")}
      ${link("addLink", SITE.addProjectUrl, "Add your project")}
    </nav>
  </div>
</header>

<article id="page" class="wrap" aria-labelledby="dTitle">
<a class="back" href="/#projects">&larr; All projects</a>
${R.detailHtml(p, SITE).replace(/<h2 id="dTitle">([\s\S]*?)<\/h2>/, '<h1 id="dTitle">$1</h1>')}
</article>

<footer>
  <div class="wrap">
    <span>This site has no cookies, no tracking and no ads.</span>
    <span class="flinks"><a href="/terms">Terms of use</a> ${link("sourceLink", SITE.sourceUrl, "Source code")}</span>
  </div>
</footer>
</body>
</html>
`;
  fs.writeFileSync(`dist/projects/${p.slug}.html`, html);
}

const pages = ["/", "/principles", "/low-cost", "/terms"].map((u) => `  <url><loc>${ORIGIN}${u}</loc></url>`);
const projectPages = PROJECTS.map((p) => `  <url><loc>${ORIGIN}/projects/${p.slug}</loc>${p.updated ? `<lastmod>${p.updated}</lastmod>` : ""}</url>`);
fs.writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.concat(projectPages).join("\n")}
</urlset>
`);
console.log(`Built ${PROJECTS.length} project pages and the sitemap.`);
