#!/usr/bin/env node
// Lab rule 24: every page fits a 375px-wide phone with no sideways scrolling.
// Serves a built site folder on 127.0.0.1 (/x is served from x, x.html or x/index.html, as Cloudflare does), opens each
// page in headless Google Chrome at 375x812 as a phone, waits until the page is still, opens every <details>, waits again, and fails if the
// page is wider than the screen, naming the widest elements that stick out. Content inside a box that scrolls or clips
// on its own (a wide table in an overflow-x: auto wrapper) is fine and isn't named.
// Usage: node tools/phone-check.mjs <folder> [page paths...]   (no paths: every page in <folder>/sitemap.xml)
// Options: --width 375 --height 812. CHROME=<path> picks the browser (default: the Mac's Google Chrome, or
// google-chrome on Linux). No dependencies: Node 18+, and Chrome over its DevTools pipe (no port, no WebSocket).
// The shared workflow .github/workflows/lab-site-checks.yml carries a copy of this file; after changing it, run
// node tools/sync-phone-check.mjs (CI fails until the copy matches).
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); if (i < 0) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const WIDTH = Number(opt("--width", 375));
const HEIGHT = Number(opt("--height", 812));
const [dirArg, ...pageArgs] = args;
if (!dirArg) { console.error("usage: node tools/phone-check.mjs <folder> [page paths...]"); process.exit(2); }
const ROOT = path.resolve(dirArg);

// --- the pages ---
let pages = pageArgs.flatMap((a) => a.split(/[\s,]+/)).filter(Boolean);
if (!pages.length) {
  const sm = path.join(ROOT, "sitemap.xml");
  if (!fs.existsSync(sm)) { console.error(`no page paths given and no ${sm}`); process.exit(2); }
  pages = [...fs.readFileSync(sm, "utf8").matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}
pages = [...new Set(pages.map((p) => (p.startsWith("/") ? p : "/" + p)))];

// --- a static server like Cloudflare's ---
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".wasm": "application/wasm", ".pmtiles": "application/octet-stream" };
function resolveFile(urlPath) {
  let p;
  try { p = decodeURIComponent(urlPath); } catch { return null; }
  const base = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, ""));
  if (!base.startsWith(ROOT)) return null;
  for (const f of [base, base + ".html", path.join(base, "index.html")]) {
    try { if (fs.statSync(f).isFile()) return f; } catch { /* next */ }
  }
  return null;
}
const server = http.createServer((req, res) => {
  const f = resolveFile(new URL(req.url, "http://x").pathname);
  if (!f) { res.writeHead(404, { "content-type": "text/plain" }); res.end("not found"); return; }
  res.writeHead(200, { "content-type": TYPES[path.extname(f).toLowerCase()] || "application/octet-stream", "cache-control": "no-store" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;

// --- Chrome over the DevTools pipe (fd 3: to Chrome, fd 4: from Chrome; messages end with \0) ---
const chromePath = process.env.CHROME || (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "google-chrome");
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "phone-check-"));
const flags = ["--headless=new", "--remote-debugging-pipe", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--disable-extensions", "--hide-scrollbars", "--mute-audio", "about:blank"];
if (process.env.CI) flags.unshift("--no-sandbox"); // GitHub's runners don't allow Chrome's sandbox
const chrome = spawn(chromePath, flags, { stdio: ["ignore", "ignore", "pipe", "pipe", "pipe"] });
let chromeErr = "";
chrome.stderr.on("data", (d) => { chromeErr = (chromeErr + d).slice(-2000); });
chrome.on("error", (e) => { console.error(`couldn't start Chrome (${chromePath}): ${e.message}. Set CHROME to its path.`); process.exit(2); });
let nextId = 1, buf = "";
const waiting = new Map(), listeners = new Set();
chrome.stdio[4].on("data", (d) => {
  buf += d;
  let i;
  while ((i = buf.indexOf("\0")) >= 0) {
    const msg = JSON.parse(buf.slice(0, i));
    buf = buf.slice(i + 1);
    if (msg.id && waiting.has(msg.id)) {
      const { ok, fail } = waiting.get(msg.id);
      waiting.delete(msg.id);
      if (msg.error) fail(new Error(msg.error.message)); else ok(msg.result);
    } else for (const l of listeners) l(msg);
  }
});
function send(method, params = {}, sessionId) {
  const id = nextId++;
  chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + "\0");
  return new Promise((ok, fail) => {
    const t = setTimeout(() => { waiting.delete(id); fail(new Error(`${method} timed out`)); }, 30000);
    waiting.set(id, { ok: (r) => { clearTimeout(t); ok(r); }, fail: (e) => { clearTimeout(t); fail(e); } });
  });
}
const event = (sessionId, method, ms = 20000) => new Promise((ok) => {
  const l = (m) => { if (m.sessionId === sessionId && m.method === method) { listeners.delete(l); clearTimeout(t); ok(true); } };
  const t = setTimeout(() => { listeners.delete(l); ok(false); }, ms);
  listeners.add(l);
});

// Runs in the page: open every <details>, let it render, then measure.
// A page that fetches its data and draws it afterwards gets until the page has been still for half a second (at most 8).
const MEASURE = `(async () => {
  const quiet = () => new Promise((r) => {
    let t = setTimeout(done, 500); const stop = setTimeout(done, 8000);
    const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(done, 500); });
    mo.observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
    function done() { mo.disconnect(); clearTimeout(t); clearTimeout(stop); r(); }
  });
  await quiet();
  document.querySelectorAll("details").forEach((d) => { d.open = true; });
  await quiet();
  if (document.fonts) await document.fonts.ready;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  await new Promise((r) => setTimeout(r, 300));
  const de = document.documentElement, cw = de.clientWidth;
  const scrolls = (el) => { const s = getComputedStyle(el); return s.overflowX !== "visible" || s.position === "fixed"; };
  const inOwnBox = (el) => { for (let p = el.parentElement; p && p !== document.body && p !== de; p = p.parentElement) if (scrolls(p)) return true; return false; };
  const out = [];
  for (const el of document.body ? document.body.querySelectorAll("*") : []) {
    const b = el.getBoundingClientRect();
    // Its box, or the content spilling out of it (a long line in a <pre>, a word that doesn't wrap)
    const spill = !scrolls(el) && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0;
    const r = { left: b.left, width: spill ? el.scrollWidth : b.width, right: spill ? Math.max(b.right, b.left + el.scrollWidth) : b.right };
    if (!r.width || (r.right <= cw + 1 && r.left >= -1)) continue;
    if (getComputedStyle(el).position === "fixed" || inOwnBox(el)) continue;
    const p = el.parentElement, pr = p && p.getBoundingClientRect();
    const parentSticksOut = pr && p !== document.body && (pr.right > cw + 1 || pr.left < -1) && !scrolls(p);
    if (parentSticksOut) continue; // name the outermost element that sticks out
    const name = el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + [...el.classList].slice(0, 3).map((c) => "." + c).join("");
    out.push({ el, spill, name, right: Math.round(r.right), left: Math.round(r.left), width: Math.round(r.width), text: (el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 60) });
  }
  // An element whose content spills only because of a child already named isn't named again
  const named = out.filter((o) => !(o.spill && out.some((c) => c !== o && o.el.contains(c.el) && c.right >= o.right - 1)));
  named.sort((a, b) => b.right - a.right);
  return { scrollWidth: de.scrollWidth, clientWidth: cw, offenders: named.slice(0, 8).map(({ el, spill, ...o }) => o) };
})()`;

let failures = 0;
try {
  const v = await send("Browser.getVersion");
  console.log(`${v.product}, ${WIDTH}x${HEIGHT} phone, ${pages.length} page${pages.length === 1 ? "" : "s"} from ${ROOT}`);
  for (const p of pages) {
    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    try {
      await send("Page.enable", {}, sessionId);
      await send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 2, mobile: true }, sessionId);
      await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }, sessionId);
      const loaded = event(sessionId, "Page.loadEventFired");
      const nav = await send("Page.navigate", { url: ORIGIN + p }, sessionId);
      if (nav.errorText) throw new Error(nav.errorText);
      if (!resolveFile(new URL(ORIGIN + p).pathname)) throw new Error("not found in the folder");
      if (!(await loaded)) throw new Error("didn't finish loading in 20 seconds");
      const { result, exceptionDetails } = await send("Runtime.evaluate", { expression: MEASURE, awaitPromise: true, returnByValue: true }, sessionId);
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
      const m = result.value;
      if (m.clientWidth !== WIDTH) {
        failures++;
        console.log(`FAIL ${p}: laid out ${m.clientWidth}px wide, not ${WIDTH}px (missing <meta name="viewport" content="width=device-width, initial-scale=1">?)`);
      } else if (m.scrollWidth > m.clientWidth) {
        failures++;
        console.log(`FAIL ${p}: ${m.scrollWidth}px wide on a ${m.clientWidth}px screen; sticking out:`);
        for (const o of m.offenders) console.log(`  ${o.name} (${o.width}px wide, from ${o.left} to ${o.right}px)${o.text ? ` "${o.text}"` : ""}`);
      } else console.log(`ok   ${p}`);
    } catch (e) {
      failures++;
      console.log(`FAIL ${p}: ${e.message}`);
    } finally {
      await send("Target.closeTarget", { targetId }).catch(() => {});
    }
  }
} catch (e) {
  failures++;
  console.error(`Chrome failed: ${e.message}\n${chromeErr}`);
} finally {
  const exited = new Promise((ok) => { chrome.once("exit", ok); setTimeout(ok, 5000); });
  chrome.kill();
  await exited;
  server.close();
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* a temp folder */ }
}
console.log(failures ? `\n${failures === 1 ? "1 page doesn't" : `${failures} pages don't`} fit a ${WIDTH}px phone (lab rule 24).` : `\nEvery page fits a ${WIDTH}px phone.`);
process.exit(failures ? 1 : 0);
