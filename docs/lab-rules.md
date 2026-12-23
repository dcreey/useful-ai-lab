# Useful AI Lab: rules for every repository

These rules apply to every public repository the site links to: this one (`useful-ai-lab`) and each project's repo in `projects.js`. A new project's repo follows them from its first commit.

`node tools/audit-repos.js` checks every rule it can: it reads the repo list from `projects.js`, looks in the local clones beside this one (or clones them with `--clone`), and asks GitHub for each repo's latest runs. The weekly Audit workflow (`.github/workflows/audit.yml`) runs it and fails, which emails the owner, when a rule breaks. Each failure names its rule number.

This file is in the repo but not on the site (`build.sh` doesn't copy it).

## The lab's promises (what every project keeps)

1. **No running cost.** No servers we pay for, no paid or metered APIs (AI models included) called by the app or on a schedule. Free, on-device or Apple-provided services only, and free public data. A one-off paid task needs the owner's approval each time. Where a project does cost money (the maps), its budget is in `docs/costs.md` and matches the site.
2. **No tracking.** No analytics, ads or third-party scripts. A site's Content-Security-Policy allows nothing from elsewhere, and never `static.cloudflareinsights.com`.
3. **Open source.** MIT license, public repository, linked from its project page on usefulailab.org. Exception: a project that builds on copyleft open-source work (such as PolicyEngine, AGPL-3.0) may use that license (GPL-3.0 or AGPL-3.0) when building on it makes the result meaningfully better. The README must say which license, why, and credit the work it builds on, and the project still keeps every other rule here, above all privacy and no running cost.
4. **The README says what it costs and links back** to the project's page (`https://usefulailab.org/projects/<slug>`), so a reader can find the plain-words description and the "Check it with AI" prompt.

## Secrets and private files

5. **No secrets in the repository, ever** (keys, tokens, passwords, origin secrets, `.env`). The Security workflow scans the whole history with gitleaks; a false positive goes in `.gitleaksignore` with a comment saying why it isn't a secret.
6. **`.gitignore` covers `.env`**, and in a repo with Terraform, `*.tfstate` and `.terraform/`.
7. **No private tooling or personal instructions in committed files.** An agent file (`CLAUDE.md`, `AGENTS.md`) holds the project's rules only: nothing copied from the owner's own setup (for example an `rtk-instructions` block, which `rtk init` adds when run inside a repo).

## Automation every repository has

8. **A Security workflow** on every push to main, every pull request and every Monday: every action pinned (ratchet), workflow mistakes and security (actionlint, zizmor), secrets in the whole history (gitleaks), known vulnerabilities in dependencies (osv-scanner). The checks live once, in this repo's `.github/workflows/lab-security.yml`; each repo's `.github/workflows/security.yml` is a short caller pinned to a commit here (`uses: 'dcreey/useful-ai-lab/.github/workflows/lab-security.yml@<sha>' # v1.0.0`). To change the checks, edit that file, push, and tag a new version (`v1.0.1`); Dependabot then proposes the new pin in every repo. A vulnerability with no fix yet is accepted only in the repo's `osv-scanner.toml`, with a reason and an `ignoreUntil` date.
9. **A CI workflow** that builds or tests the project and runs linters that catch mistakes, not style (ruff with the rules in `pyproject.toml`, SwiftLint with the mistake-only rules, `node --check`, `terraform validate`).
10. **Dependabot** (`.github/dependabot.yml`): weekly, grouped, for github-actions and each package ecosystem in the repo.
11. **The latest run of every workflow on main passes.** A red run is fixed, not re-run until it happens to pass. A job GitHub cancels for want of a machine is re-run.

## Pinning

12. **Every action is pinned to a full commit SHA, with its version as a comment** (`uses: 'actions/checkout@<sha>' # v7.0.1`), and every container image to a digest. Use the newest release when adding or bumping one. Dependabot proposes updates.
13. **Every dependency is locked or pinned exactly:** `uv.lock`, `package-lock.json`, `Package.resolved`, or a `requirements.txt` where every line is `name==version` (generate it with `uv pip compile`, and have CI check it still matches `pyproject.toml`).
14. **Every tool a workflow installs is pinned:** `pip install name==version`, `uvx name==version` (or `name@version`), `setup-uv` with a `version:`. A binary downloaded with `curl` is checked against its published sha256. These pins are the ones Dependabot can't update: the audit reports when a newer release exists.

## Workflow safety

15. **Every workflow sets top-level `permissions:`** (`{}` or `contents: read`); a job that needs more asks for it itself.
16. **Every `actions/checkout` sets `persist-credentials: false`**, unless a later step pushes with that checkout (say so in a `# zizmor: ignore[artipacked]` comment).
17. **Values from outside reach `run:` scripts through `env:`**, never as `${{ }}` inside the script: event payloads, inputs, branch names, step outputs. zizmor (rule 8) fails on the risky ones; constants such as `${{ matrix.index }}` are fine.

## Working in a repository

18. **Agents commit; only the owner decides when to push to main.** A push to main is live: it publishes the site or the data, or ships what users get. Exnay's main takes pull requests only.
19. **Every repo has an agent file** (`CLAUDE.md`, or `AGENTS.md` where that's the convention) with the block below, copied exactly. The audit checks it matches this file; change the block here, then copy it to every repo.
20. **Change one project's facts in one place.** Budgets, status and links live in `projects.js` (and each repo's `docs/costs.md`); the repo's README and the site page follow it.

## Sites and apps

21. **Every search, filter, selection and other user action is kept in the URL's query parameters**, so reload, back/forward and a shared link bring back the same view. This covers a site's pages and an app's web pages and deep links. Read the parameters on load, and update them as the person acts: `history.replaceState` while they type or drag (one history entry per view, not per keystroke), `history.pushState` when they move to a new view, such as opening a record. Leave defaults out, so links stay short. **Anything personal never goes in the URL:** what a person types about themselves (income, usage, copays, names, addresses, health details). URLs end up in browser history, server logs and shared links, so that stays in memory or on the device.
22. **Where it makes sense, every search result, record or page view has buttons to hand its data to the person's AI**, so they can take everything relevant on screen to the AI chat they choose. A "Copy for AI" button copies the view's data with its sources, dates, caveats and a suggested question, capped in size. "Ask Claude / ChatGPT / Grok / Perplexity" links open that chat with a prompt, using the link formats in the site's `render.js` (`AI_CHATS`). A big view is summarized or capped, not copied whole. The site itself sends nothing anywhere. **Personal inputs are included only when the person chooses**, and never go in a link or URL (rule 21).
23. **Every site keeps its `sitemap.xml`, `llms.txt` and `robots.txt` up to date and consistent**, with each other and with the other lab sites, so search engines and AI tools find every page and describe it the same way. Update them in the same change as the pages, data files or the site's description. `robots.txt` allows everyone, AI crawlers included, and points to the sitemap. `llms.txt` follows usefulailab.org's own: what the site is, its main pages, its data files and their sources, the lab's principles, and a link back to usefulailab.org. `sitemap.xml` lists every public page, with `lastmod`. Where a site is built, its build writes or checks them.

## The block for each repo's agent file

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
