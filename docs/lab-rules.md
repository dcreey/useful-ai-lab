# Useful AI Lab: rules for every repository

These rules apply to every public repository the site links to: this one (`useful-ai-lab`) and each project's repo in `projects.js`. A new project's repo follows them from its first commit.

`node tools/audit-repos.js` checks every rule it can: it reads the repo list from `projects.js`, looks in the local clones beside this one (or clones them with `--clone`), and asks GitHub for each repo's latest runs. The weekly Audit workflow (`.github/workflows/audit.yml`) runs it and fails, which emails the owner, when a rule breaks. Each failure names its rule number.

This file is in the repo but not on the site (`build.sh` doesn't copy it).

## The lab's promises (what every project keeps)

1. **No running cost.** No servers we pay for, no paid or metered APIs (AI models included) called by the app or on a schedule. Free, on-device or Apple-provided services only, and free public data. A one-off paid task needs the owner's approval each time. Where a project does cost money (the maps), its budget is in `docs/costs.md` and matches the site.
2. **No tracking.** No analytics, ads or third-party scripts. A site's Content-Security-Policy allows nothing from elsewhere, and never `static.cloudflareinsights.com`.
3. **Open source.** MIT license, public repository, linked from its project page on usefulailab.org. Exception: a project that builds on copyleft open-source work (such as PolicyEngine, AGPL-3.0) may use that license (GPL-3.0 or AGPL-3.0) when building on it makes the result meaningfully better. The README must say which license, why, and credit the work it builds on, and the project still keeps every other rule here, above all privacy and no running cost.
4. **The README says what it costs and links back** to the project's page (`https://usefulailab.org/projects/<slug>`), so a reader can find the plain-words description and the "Check it with AI" prompt.

## The question

36. **Every project tries to answer one question an everyday person would ask.** Write it the way they'd say it to a friend ("Is my medical bill right?"), with no jargon, and don't start a project until you can. The project's page tells the story around it, in this order: the question, why it's hard to answer today, how the project goes about it, and the answer so far, including what we still don't know. `question` and `answer` in `projects.js` hold the first and last; `description` holds the middle. Update `answer` when the project learns something, and never claim more than it has shown. The build stops if a project has no question or no answer. (Numbered 36 so the other rules keep their numbers.)

## Facts

37. **Unknown is shown as unknown, and "checked" names its source and date.** People act on what our pages say, so a gap must never look like a fact.
    - **A missing, unreadable or unreachable value says so in plain words** ("we don't know", "fee not known, check the label"). It never becomes zero, "none", "no", a pass, a fail, a low score or a default from somewhere else (such as the federal limit shown as a state's). It never wins a ranking or a "best" pick, and it stays out of averages. A parser that meets a value it can't read reports it instead of guessing.
    - **"Checked", "confirmed" and "verified" mean someone or something opened the source and found that fact in it.** Each such fact keeps its source link, the date, and who or what checked it (a person, a script, an AI model). Finding that a link opens isn't checking the fact. Without all three it's "not checked yet". Never change the label in bulk without the records behind it.
    - **A source is credited only with what it says**, and words in quotation marks are the source's own.
    - **Data that goes out of date shows its date beside the answer**, with a warning once it's older than its refresh schedule.
    - **Tests cover it:** each parser and ranking has a test with a missing and an unreadable value. Before a project adds many records at once (more states, banks or programs), someone checks a random sample against the original sources and writes down what they found.

    (Added December 30, 2026, after an audit found plans with cancellation fees listed as having none, federal limits shown as states' own, and unknown bank logins scored as failures.)

38. **Every entry on every site shows when it was last updated or checked.** An entry is anything a person looks up or compares: a plan, price, program, bank, card, clinic, claim or rule.
    - **The date sits with the entry**, in plain words, visible without opening or hovering, on a phone too. In a list, one date at the top is enough only when every entry in it shares that date; otherwise each row has its own.
    - **Say which date it is.** "Updated" is when a script last copied it from the source, "Checked" is when someone or something opened the source and found the fact there (rule 37), and "Link checked" means only that the link opened. A source's own date is named as such ("prices from the week of December 23").
    - **No date means "Not checked yet".** Never fill the gap with today's date, the build date, the file's date or another entry's date.
    - **The date goes wherever the entry goes:** Copy for AI, downloads and shared data include it.
    - **A test named `every entry shows its date`** covers every kind of entry, with one that has no date. The lab audit looks for that test in every live site's repo, and checks the dates in the data files it knows (`DATED` in `tools/audit-repos.js`): add a new site's there.

    (Added December 30, 2026.)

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
19. **Every repo has an agent file** (`CLAUDE.md`, or `AGENTS.md` where that's the convention) with the short block below, copied exactly. It names only the rules never to break and points here, so it rarely changes: the rules themselves live in this file alone, and a repo's agent reads them here. Don't copy rules into a repo's agent file; write only what is particular to that project. The audit checks the block matches this file.
20. **Change one project's facts in one place.** Budgets, status and links live in `projects.js` (and each repo's `docs/costs.md`); the repo's README and the site page follow it.
39. **Keep code, comments and every written word concise.** Extra code is extra surface area for bugs; extra prose hides what matters.
    - **Code:** Write the smallest, clearest change that solves the problem. No speculative abstractions, single-use wrappers, dead exports or redundant branches.
    - **Comments:** Say *why* in one line when code isn't obvious. Never narrate what the next line does or repeat types and names in docblocks.
    - **Tests:** Pin each distinct user-facing behavior once. Share setup helpers instead of repeating boilerplate, and skip tests that restate literals or check mock plumbing.
    - **Commits, PRs and docs:** Short imperative subject (≤72 characters); add 1–3 sentences only when *why* isn't clear from the subject. No filler or essays.
    - **User-facing text:** Plain words, as short as they can be while staying accurate and unambiguous.

    (Added December 30, 2026. Numbered 39 so the other rules keep their numbers.)
40. **Attribute every featured or third-party project unmistakably to its real owners.** Whenever a site lists a project made or owned by someone else (`credit` set in `projects.js`), credit its real creators on the card and at the top of the project page, state clearly that it is an independent project featured here (not made or owned by Useful AI Lab), omit the lab's sponsor link (`sponsor: false`), exclude its repo from the lab's own `principles.html` audit list, and word its "Check it with AI" prompt to name the real creator rather than saying "from Useful AI Lab". (Added January 1, 2027. Numbered 40 so the other rules keep their numbers.)

## Sites and apps

21. **Every search, filter, selection and other user action is kept in the URL's query parameters**, so reload, back/forward and a shared link bring back the same view. This covers a site's pages and an app's web pages and deep links. Read the parameters on load, and update them as the person acts: `history.replaceState` while they type or drag (one history entry per view, not per keystroke), `history.pushState` when they move to a new view, such as opening a record. Leave defaults out, so links stay short. **Anything personal never goes in the URL:** what a person types about themselves (income, usage, copays, names, addresses, health details). URLs end up in browser history, server logs and shared links, so that stays in memory or on the device.
22. **Where it makes sense, every search result, record or page view has buttons to hand its data to the person's AI**, so they can take everything relevant on screen to the AI chat they choose. A "Copy for AI" button copies the view's data with its sources, dates, caveats and a suggested question, capped in size. "Ask Claude / ChatGPT / Grok / Perplexity" links open that chat with a prompt, using the link formats in the shared kit's `kit/ai-copy.js` (`AI_CHATS`, the same as the site's `render.js`). A big view is summarized or capped, not copied whole. The site itself sends nothing anywhere. **Personal inputs are included only when the person chooses**, and never go in a link or URL (rule 21).
23. **Every site keeps its `sitemap.xml`, `llms.txt` and `robots.txt` up to date and consistent**, with each other and with the other lab sites, so search engines and AI tools find every page and describe it the same way. Update them in the same change as the pages, data files or the site's description. `robots.txt` allows everyone, AI crawlers included, and points to the sitemap. `llms.txt` follows usefulailab.org's own: what the site is, its main pages, its data files and their sources, the lab's principles, and a link back to usefulailab.org. `sitemap.xml` lists every public page, with `lastmod`. Where a site is built, its build writes or checks them. `kit/robots.txt` and `kit/llms.txt` in this repo are the templates.
24. **Every page fits a 375px-wide phone with no sideways scrolling.** Wide tables scroll inside their own box (`overflow-x: auto`), long words and links wrap, and form controls (selects, inputs, buttons) never grow past their container (`max-width: 100%`). Every page has `<meta name="viewport" content="width=device-width, initial-scale=1">`. The shared phone check enforces it: `.github/workflows/lab-site-checks.yml`, which each site's CI calls pinned to a commit here (like rule 8), opens every page as a 375x812 phone with every `<details>` open and names what sticks out. Run it locally with `node tools/phone-check.mjs <built folder> [page paths]` (Google Chrome; no paths means every page in the sitemap).

## Tests

25. **Unit tests cover everything, and they finish in 5 minutes or less.** Every rule, calculation, parser, data check and screen's logic has unit tests. They run in a CI job named `Unit tests` on every pull request and every push to main. **On GitHub, that job takes 5 minutes or less from start to result**, setup included. To stay fast, unit tests use no network, no live sites and no real browsers or simulators: give them fixtures, small sample files and fakes. **A failing `Unit tests` job blocks merging:** it is a required check on main, and nothing goes to main while it is red. A test too slow for 5 minutes becomes an end-to-end test (rule 26) or is made smaller.
26. **End-to-end tests cover every user workflow, and they block releases.** Each test is one thing a person wants to do, written as what they do and what they expect to happen: name it after the workflow ("look up a knee MRI at a nearby hospital and copy the prices for AI"), take the steps a person would take, and check what they would see. It runs the real thing: the built site in a browser, the app in the simulator, the pipeline on real files. End-to-end tests may take longer than 5 minutes. They run in a CI job named `End-to-end tests`, and **every release waits for them to pass**: `pipeline push`, a TestFlight or App Store upload, publishing a package. **Ordinary commits never wait for them.** Where a push to main is the release (a site that publishes on push), split them in two: a light `Smoke tests` job of the few most important workflows, which finishes in 5 minutes or less and runs with the unit tests, and the full `End-to-end tests` job, which runs separately (every night and on demand, not on every push) and opens an issue or emails the owner when it fails. A failing full run blocks the next push until it's fixed. A new workflow gets its test in the same change; a bug a person could hit gets a test of the workflow that hit it. Exception: a standalone tool with no service of its own (gcost, say) may run its end-to-end tests against mocks of the cloud it calls, as long as they drive the built program through every user workflow.

## Cloud costs

Cloud storage looks free and isn't. Every write, read, list and early delete is billed per request or per GB, so a script that touches many files can cost more in an hour than the lab's monthly budget. (In December 2026 one backup to an Archive bucket was billed for about 690,000 write requests: $34 in one day.) These rules apply to every cloud bucket and service the lab uses, and to every agent working on it.

27. **Estimate before any bulk cloud operation, and ask the owner above $1.** Before running anything that uploads, downloads, copies, syncs, lists, deletes or rewrites more than 1,000 files or more than 1 GB in cloud storage, count the files, bytes and requests and price them from the provider's current price page: writes, reads, listing, retrieval fees, early-delete fees, network egress. Write the estimate down (in the command's output, the commit or the PR). If it's over $1, stop and ask the owner with the numbers. Never re-run a costly operation "to see if it works"; test on a few files first. Every `gcloud storage` (and `gsutil`) command goes through [gcost](https://github.com/dcreey/gcost), which does this pricing: on the owner's Mac its Claude Code hook (user settings, every project) holds each command against a budget, confirms it after it runs, and asks the owner before going over; scripts and other agents run `gcost gcloud storage ...`, or `gcost estimate` then `gcost confirmed <hold> --exit $?`. Never bypass it (calling gcloud by another path, editing its budget or settings).
28. **Few big files, not many small ones.** Request charges are per file, so pack small files (tar, zip, Parquet, SQLite) before uploading: 70,000 photos as one archive is one write, not 70,000 (or several times that, with retries and split uploads). A job that would write more than 1,000 objects packs them first.
29. **Upload and download only what changed, and find out from a local record, not the bucket.** Each job keeps a manifest of what it has uploaded (path, size, hash) and compares against that. Never list or scan a large bucket to see what's in it, or to measure it (`ls -r`, `du`, a full `rsync` comparison): listing is billed per 1,000 files, at the storage class's write price. Use `rsync` only on a small tree, and keep files unchanged on disk when their content hasn't changed, so dates don't trigger re-uploads.
30. **Use the Standard storage class.** Nearline only for a backup that's read less than once a month, and only as a few large files. Never Coldline or Archive: their writes and reads cost many times more, and every file is billed for 90 or 365 days even if deleted. Set the class in Terraform, never leave it to a default, and don't keep a cloud copy of data that can be fetched again from its source.
31. **Every cloud job has a ceiling.** Uploads, downloads and syncs cap their retries (3 at most) and the total number of requests or bytes per run, and stop instead of looping. A stuck job is killed, not left running.
32. **Visitors never read from cloud storage directly.** Sites are served through Cloudflare's free cache with long cache times, so a visitor costs the lab nothing. Large data downloads go through the same cache or a free host (GitHub releases), never a bucket that bills egress.
33. **Every project has a budget, and costs are checked.** Each cloud project has its own budget alert at a few dollars (50%, 90%, 100%), billing data is exported so costs are visible by service the next day, and the owner reviews costs monthly. Unused projects, buckets and services are deleted. An agent that sees an unexpected cost stops the work that might cause it and tells the owner.

## Repository settings

34. **Nobody can rewrite or delete the default branch's history, not even the owner.** Every repo has a ruleset named `Protect history` on the default branch (`~DEFAULT_BRANCH`), active, with two rules: block force pushes (`non_fast_forward`) and block deletion (`deletion`), and **no bypass list**. It requires nothing else: pull requests, reviews and checks belong to the `Default` ruleset, which the owner can bypass. A mistake on main is fixed with a new commit (`git revert`), never by rewriting history. A secret pushed by mistake is revoked at its source first; removing it from history needs the owner to turn this ruleset off on purpose, rewrite, and turn it back on.

## Manual refreshes

35. **Every recurring task that isn't fully automatic is listed in the repo's `refresh.yml`, or it doesn't exist.** That covers data a script can't fetch (a site that blocks scripts, a PDF that changes form), yearly figures (poverty guidelines, tax amounts), app builds that expire, renewals and reviews. `node tools/refreshes.mjs` in this repo reads every repo's file every week, opens a GitHub issue here for each item coming due (label `refresh`, assigned to the owner, with the steps and the agent prompt), closes it once the work shows up, and keeps a pinned "Refresh calendar" issue. Lab-wide items (renewals, tokens, the monthly cost review) live in this repo's own `refresh.yml`. The format:

```yaml
- id: maine-standard-offer             # unique in the repo, kebab-case
  what: Read Maine's standard offer rates for each utility
  why_manual: www.maine.gov blocks scripts, so the rates are read by hand
  schedule: { months: [1, 7], day: 5 } # or { monthly: 3 } (day of month), { yearly: "10-15" },
                                       # { every_days: 80 }, or { once: "2027-03-01" }
  lead_days: 10                        # open the reminder this many days early (default 14)
  who: agent                           # agent (an AI agent can do it from agent_prompt), owner, or owner+agent
  agent_prompt: "In ~/dev/power-plan-check, update Maine's standard offer from the PUC's published rates, run npm test, and commit."
  steps: ["Open the PUC's standard offer page", "Update data/states/me.json", "npm test"]   # optional
  done_when: { path: data/states/me.json }   # when it was last done, read from the repo itself:
                                       #   { path }           the last commit that changed this path
                                       #   { path, match }    the last commit whose diff in path matches this regex
                                       #   { path, field }    a date in this JSON file (dotted field name)
                                       #   { issue: closed }  the last refresh issue for it was closed
  est_time: 20m
  est_cost: $0                         # money, per rule 27; say if it needs the owner's approval
  confirm: "..."                       # optional: a date or fact still to be checked
```

The last-done date always comes from the repo or the closed issue, never typed in by hand, so finishing the work is enough to clear the reminder. An item more than 30 days overdue fails the weekly run.

## Shared code (the kit)

Code every site needs lives once, in this repo's `kit/`, rather than being rewritten in each repo:

- `kit/ai-copy.js`: rule 22. The "Copy for AI" text (capped at 20,000 characters, tables cut to fit, personal lines left out unless the person chooses), the Ask Claude / ChatGPT / Grok / Perplexity links (the data rides in the link only when it isn't personal and every link stays under 6,000 characters; otherwise a short prompt, and the page copies the data first), and the row of buttons with "See what's copied".
- `kit/url-state.js`: rule 21. Reads a view from the query parameters and writes it back, leaving defaults out, with `replaceState` while typing and `pushState` for a new view.
- `kit/robots.txt`, `kit/llms.txt`: rule 23, the templates to fill in.

A site's Content-Security-Policy allows no scripts from elsewhere, so a repo keeps its own copy: `node tools/vendor-kit.mjs <commit sha> <folder>` (run from a clone of this repo, or with `--from <clone>`) copies the kit's scripts from that commit, checks each against the kit's `SHA256SUMS` at that commit, and writes the commit and sha256 into a header line. `node tools/vendor-kit.mjs --check <folder>` checks the copies weren't edited. Never edit a vendored copy; change the kit here, then vendor again. **New sites use the kit from the start. Existing sites switch to it the next time their Copy for AI or URL handling changes.**

## The block for each repo's agent file

<!-- lab-rules:start -->
## Useful AI Lab rules

This repository is part of the Useful AI Lab (usefulailab.org). The full rules are docs/lab-rules.md in github.com/dcreey/useful-ai-lab; read them before changing this repo. The ones never to break:

- No running cost: no paid servers, no paid or metered APIs (AI included).
- No tracking, ads or third-party scripts.
- No secrets in the repo, ever.
- Pin everything: actions by commit SHA, dependencies in a lock file, tools by version.
- Nothing personal in a URL or link.
- Show unknown as unknown (rule 37); keep code, comments and text concise (rule 39).
- Commit freely; push to main only when the owner says so (main is live).
<!-- lab-rules:end -->
