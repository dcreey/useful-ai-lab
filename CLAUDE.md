# Useful AI Lab (usefulailab.org)

Static site: `index.html`, `principles.html`, `low-cost.html`, `terms.html`, `projects.js` (all project data; field list at the top), `render.js` (draws a project; shared by the homepage and the build), `llms.txt`, `robots.txt`. No framework, no backend.

`build-pages.js` runs during `build.sh` and writes one page per project (`/projects/<slug>`, plain HTML with the homepage's styles copied in, since the Content-Security-Policy allows only inline styles) and `sitemap.xml`. Edit projects only in `projects.js`. Old `/#<slug>` links redirect to the project's page.

Translations: the build also writes every page in Spanish, French and German (`/es/`, `/fr/`, `/de/`), from `i18n/<lang>.json`, which maps each English text (whitespace collapsed, inner HTML kept) to its translation. A missing entry falls back to English, so changing English text leaves that piece in English until it is translated again; the build prints how many are missing. After an English edit, run `node build-pages.js --missing <lang>` for each language, add the translations (same tags, ids and links as the English), and rebuild until it reports 0. Mark nav or footer text with `data-t` to have it translated; names of projects and people are never translated.

Link previews: every page has share tags and a 1200x630 preview image (`previews/<lang>/<slug>.png`, `site.png` for the other pages; the maps use the English project images). The images are made by `node make-previews.js`, which needs Google Chrome, so they're committed rather than built on Cloudflare. After changing a project's name or tagline, or the mission (or their translations), run it and commit `previews/`. Until then the build warns and that page uses the site image.

## Publishing

- Hosted on Cloudflare Workers (free plan), project `useful-ai-lab`, connected to this GitHub repo. **Every push to `main` publishes the site within about 2 minutes.** Preview locally first (`sh build.sh`, then serve `dist/` with a server that maps `/projects/x` to `projects/x.html`, as Cloudflare does). Other branches get preview addresses and don't touch the live site.
- `build.sh` copies an allow-list of files into `dist/`, and `wrangler.jsonc` publishes `dist/`. A new file the site serves must be added to `build.sh`, or it won't be published. Never publish repo files (`.claude/`, `.github/`, `CLAUDE.md`, README).
- `_headers` sets the security headers. The Content-Security-Policy allows no outside resources: scripts and styles inline or from this site, images only `data:`. Anything loaded from elsewhere (fonts, scripts, images, analytics) fails until the policy allows it, and the site promises no tracking. Never allow `static.cloudflareinsights.com`: Cloudflare injects its analytics on the free plan, and this policy is what blocks it.
- `/terms.html` redirects to `/terms` (Cloudflare's default HTML handling). Both work.

## Content rules

- Project budgets in `projects.js` match `docs/costs.md` in each project's repo (Medical Cost Map: ../healthcare-map, Who Owns It?: ../pe-tracker). Change them together.
- Every project past the idea stage has its public GitHub repo in `links`, so its page gets the "Check it with AI" section. The build names any that don't.
- `live` (a working version) and `app` (where to install it) put a "See it live" / "Get the app" button at the top of a project. Use only public URLs.
- Never publish the parents' lawsuit, the novak/ analysis, the sublease, travel-map or claude-mon. Don't name litigants or the family case. BananaBucks: credit Riva Reed only.

## Domain and Cloudflare (dashboard, not in code)

DNS for usefulailab.org is on Cloudflare; the registrar is Porkbun. As set on 2026-12-17:

| Setting | Value | If it changes |
| --- | --- | --- |
| Records | `usefulailab.org` and `www`: Worker custom domains; `medical-costs`, `who-owns-it`: proxied CNAMEs to `ghs.googlehosted.com` | The maps are configured in their own repos (`docs/cdn.md`, "Live configuration"). |
| Redirects | `www` → root (Redirect Rule, 301); Always Use HTTPS | — |
| TLS | minimum 1.2; HSTS 6 months with includeSubDomains, no preload; SSL mode **Full**, not Full (strict) | HSTS: every subdomain must be HTTPS for 6 months. Full (strict) breaks the maps when Google's certificates can't renew behind the proxy. |
| Tiered Cache | Smart Tiered Caching on | The maps re-check their page files every 60 seconds; without it every Cloudflare location does, which gets expensive at high traffic (the maps' `docs/cdn.md`). |
| Bots | Bot Fight Mode off; AI Crawler and Agent policies all Allow; Bot Preference Sync off; AI Labyrinth off; Browser Integrity Check off; managed ruleset on | VPN users, headless browsers and AI tools would be challenged. The site invites AI tools (`robots.txt`, `llms.txt`). |
| DNSSEC | on; DS record at **Porkbun** (key tag 2371, algorithm 13, digest type 2) | Before turning DNSSEC off or moving DNS off Cloudflare, delete the DS record at Porkbun first and wait a day, or the domain stops resolving. |
| Email | null MX, `v=spf1 -all`, `_dmarc` `v=DMARC1; p=reject;` | The domain can't send or receive email. Replace all three before setting up email. |
| `google-site-verification` TXT | keep | The maps' Cloud Run domain mappings depend on it. |

Netlify is no longer used (site deleted 2026-12-17).

"Check it with AI": each project page with a GitHub repo in `links`, and the principles page, has buttons that open Claude, ChatGPT, Grok and Perplexity with a prompt asking them to audit the code against the page's claims, plus a Copy button. The prompt is built in `render.js` (`auditPrompt`, from `principles`, `live`, `method.summary` and the repo links) and translated like other text. The link formats were tested in December 2026 (Gemini and Copilot ignore prompts in links); if a service stops filling in the prompt, change or drop it in `AI_CHATS`.

<!-- lab-rules:start -->
## Useful AI Lab rules

This repository is part of the Useful AI Lab (usefulailab.org). The full rules, and the script that checks them, are in the lab's site repo: `docs/lab-rules.md` and `tools/audit-repos.js` in github.com/dcreey/useful-ai-lab. In short:

- No running cost: no paid servers or paid/metered APIs, AI included. No tracking, ads or third-party scripts.
- No secrets in the repo, ever. No private tooling blocks (such as `rtk-instructions`) in committed files.
- Pin everything: actions by commit SHA with the version as a comment, containers by digest, dependencies in a lock file or `==`, tools a workflow installs by version, downloaded binaries by sha256.
- Workflows: top-level `permissions:`, `persist-credentials: false` on checkout, values reach `run:` scripts through `env:`. Keep the Security workflow, CI and Dependabot green.
- Every search, filter, selection and other user action is kept in the URL's query parameters (a site's pages, and an app's web pages and deep links), so reload, back/forward and shared links restore it. Never anything personal (income, usage, copays, names, addresses, health details).
- Where it makes sense, every search result, record or page view has a "Copy for AI" button and Ask Claude / ChatGPT / Grok / Perplexity links, so a person can take what's on screen to their own AI. The site sends nothing itself; personal inputs only by the person's choice, never in a link.
- Every site keeps `sitemap.xml`, `llms.txt` and `robots.txt` current and consistent with the other lab sites, and updates them in the same change as its pages, data files or description. robots.txt allows everyone, AI crawlers included.
- Commit freely; push to main only when the owner says so (main is live).
<!-- lab-rules:end -->
