// Makes the link-preview images (previews/<lang>/<page>.png, 1200x630) that chat apps show when
// someone sends a link to the site. Not run by the Cloudflare build, which has no browser: run it
// on a computer with Google Chrome after changing a project's name or tagline, or the mission,
// then commit previews/. The build says when an image is missing or out of date.
//
//   node make-previews.js            remake only the images that are missing or out of date
//   node make-previews.js --all      remake every image
//   CHROME=/path/to/chrome node make-previews.js
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const all = process.argv.includes("--all");
const specs = JSON.parse(execFileSync("node", ["build-pages.js", "--preview-specs"], { encoding: "utf8", maxBuffer: 1 << 26 }));
const manifestFile = "previews/manifest.json";
const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, "utf8")) : {};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "previews-"));

function page(spec) {
  const site = spec.file.endsWith("/site.png");
  return `<!DOCTYPE html><html lang="${spec.lang}"><head><meta charset="utf-8"><style>
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body { background: #f6f4ee; color: #1b1b18; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
         box-sizing: border-box; padding: 64px 76px 56px; display: flex; flex-direction: column; border-top: 14px solid #2f6b3a; }
  .mark { display: flex; align-items: center; gap: 16px; font: 600 32px ui-serif, "Iowan Old Style", Georgia, serif; }
  .dot { width: 34px; height: 34px; border-radius: 9px; background: #2f6b3a; position: relative; }
  .dot::after { content: ""; position: absolute; inset: 10px; border-radius: 50%; background: #f6f4ee; }
  main { flex: 1; display: flex; flex-direction: column; justify-content: center; }
  h1 { font: 400 ${site ? 68 : 78}px/1.08 ui-serif, "Iowan Old Style", Georgia, serif; letter-spacing: -.01em; margin: 0 0 22px;
       display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
  p { font-size: 34px; line-height: 1.35; color: #5f5d55; margin: 0;
      display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
  ${site ? "p { font: 26px ui-monospace, Menlo, monospace; text-transform: uppercase; letter-spacing: .06em; color: #2f6b3a; order: -1; margin-bottom: 22px; }" : ""}
  footer { font: 24px ui-monospace, "SF Mono", Menlo, monospace; color: #5f5d55; }
</style></head><body>
  <div class="mark"><span class="dot"></span>Useful AI Lab</div>
  <main><h1>${esc(spec.heading)}</h1><p>${esc(spec.text)}</p></main>
  <footer>usefulailab.org</footer>
</body></html>`;
}

let made = 0;
for (const spec of specs) {
  const out = path.join("previews", spec.file);
  const cur = manifest[spec.file];
  if (!all && cur && cur.heading === spec.heading && cur.text === spec.text && fs.existsSync(out)) continue;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const html = path.join(tmp, spec.file.replace("/", "-") + ".html");
  fs.writeFileSync(html, page(spec));
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    `--user-data-dir=${path.join(tmp, "profile")}`, "--window-size=1200,630", `--screenshot=${path.resolve(out)}`, "file://" + html], { stdio: "ignore" });
  manifest[spec.file] = { heading: spec.heading, text: spec.text };
  made++;
  console.log("made", out);
}
const sorted = {};
for (const k of Object.keys(manifest).sort()) if (specs.some((s) => s.file === k)) sorted[k] = manifest[k];
fs.writeFileSync(manifestFile, JSON.stringify(sorted, null, 1) + "\n");
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${made} image${made === 1 ? "" : "s"} made, ${specs.length - made} already up to date.`);
