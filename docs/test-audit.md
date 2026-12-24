# Test audit against rules 25 and 26

December 24, 2026. Rules: `docs/lab-rules.md`, "Tests". Rule 26 as of d37b2b7: sites that publish on push get a `Smoke tests` job (5 minutes or less, beside the unit tests), and the full `End-to-end tests` job runs nightly and on demand.

How the numbers were found:
- **CI unit time** is the median job time (start to finish) of the last 5 successful runs on main of the job that runs the unit tests. Where no run of that job succeeded on main, the table says so.
- **Blocks merge** comes from main's rulesets (`/rules/branches/main`). Classic branch protection returned 404 on every repo.
- `node tools/audit-repos.js` now checks this (commits 0a1d492 and 6ab2406). Today it gives 13 FAILs (no repo has a job named `Unit tests`), a "no required `Unit tests` check" warning for every repo, a "no `End-to-end tests` job" warning for every repo, and a "no `Smoke tests`" warning for each of the five push-to-publish sites.

## Summary

| Repo | Unit tests | CI unit time | Blocks merge | E2E | Release gated by E2E |
| --- | --- | --- | --- | --- | --- |
| healthcare-map (Medical Cost Map) | partial | 7s | no | partial (golden cases in `qa`) | partial: `pipeline push` needs QA, but not the site |
| pe-tracker (Who Owns It?) | partial (a Python test that CI never runs) | 6s | no | no | no |
| opt-out-kit (Exnay) | yes | **6m11s** (Mac package tests); the whole CI run takes 12.5 min | no | yes (130 UI workflow tests) | App Store yes; **TestFlight no** |
| el-pie / flasher (El Pie) | yes, in a simulator | **no success on main**; the one run that got a machine failed after 27m50s | no | written (52 UI tests), not in CI | App Store by hand; **TestFlight no** |
| banana-bucks / spend | **no** | none | no | no | no |
| ai-detection-law | partial | 22s | no | no | no |
| credit-card-archive (Card Benefits) | **no** | none (lint only) | no | no | no (publishes on push) |
| green-card-helper | yes (core only) | **no success**: the macOS job got no machine in any of its 8 CI runs | no | no | no |
| bill-checker | yes (core) | 40s (1 success; later 89s) | no | partial (sample bills through the analyzer) | no |
| benefits-finder | yes | 11s site, 41–68s Swift (macOS often gets no machine) | no | no | no (publishes on push) |
| drug-price-check | yes | 7s | no | no | no (publishes on push) |
| power-plan-check | partial (`site/app.js` untested) | 7s | no | no | no (publishes on push) |
| useful-ai-lab (this site) | partial | 7s (+ 102s phone check) | no | no | no (publishes on push) |
| offline-app-policies | n/a (4 markdown files, no code, no workflows, not in projects.js) | – | – | – | – |

## Biggest gaps across the lab

1. **Nothing blocks merging, and making checks required wouldn't change that today.**
   - Every repo's `Default` ruleset requires only the three Lab security checks. opt-out-kit and credit-card-archive require none.
   - All 13 rulesets let admins bypass `always`, so the owner can push past any required check.
   - So adding `Unit tests` as a required check stops pull requests (Dependabot's, the weekly data PRs), not the owner's own pushes.
   - **Decision for the owner:** keep the admin bypass and treat "red CI on main" as the rule, or remove it and work through pull requests.
2. **macOS machines are the bottleneck.**
   - The jobs below were all cancelled with no runner and no steps. GitHub never gave them a machine.
     - el-pie: 5 of the last 6 CI runs. The sixth got a machine and failed after 28 minutes.
     - green-card-helper: all 8 of its CI runs.
     - bill-checker: 5 of 6.
     - benefits-finder: most runs.
     - banana-bucks: 2 of 6.
   - A unit test job that waits 15–25 minutes for a Mac can't meet a 5-minute rule.
   - **Fix:** run the pure-logic packages with `swift test` on Linux.
     - GreenCardCore imports only Foundation: ready as is.
     - BenefitsKit uses `URLSession` in `PolicyEngineAPIEngine`. On Linux that needs `#if canImport(FoundationNetworking)` first, a small change.
     - BillCore guards Vision, PDFKit and ImageIO. But `CoreGraphics` is imported unguarded in `TextReader.swift`, and `Prices.swift` uses `URLSession`, so it needs both fixed first, a medium change.
     - Keep the iOS app build in a separate, non-required job.
3. **Unit tests that are too slow or need a simulator.**
   - opt-out-kit's Mac package tests take 6–7 minutes.
   - el-pie runs its whole unit suite in an iPhone simulator. Its only real run on GitHub took 28 minutes and failed. Its docs say "under 5 minutes" and that the repo is private and has no workflows, which is out of date.
4. **Releases don't wait for E2E.**
   - TestFlight uploads (opt-out-kit, el-pie, and by hand for banana-bucks, green-card-helper, bill-checker, benefits-finder) wait for unit tests at most.
   - None of the five push-to-publish sites has a smoke set or a browser test of a user workflow. The only browser check is lab rule 24's phone-width check.
5. **No unit tests at all:** banana-bucks and credit-card-archive.

## Per repo

Size: S = under a day, M = a few days, L = a week or more.

### healthcare-map (Medical Cost Map)
- **Unit tests:**
  - `tests/test_regressions.py` has 3 tests, `test_sitemap.py` 4, `ai_copy.test.mjs` 1.
  - Untested: `pipeline/build.py` (1,035 lines), `ingest.py` (834), `discover.py`, `locate.py`, `sites.py`, `pack.py`, `estimate.py`, and `web/app.js` (2,975 lines, the whole map UI).
  - No network or browser in the unit tests (`find_files` uses a fake handler).
  - CI jobs: `Python: lint, lock file, compile` 7s and `Page scripts parse` 5s. Neither is named `Unit tests`, neither is required.
- **E2E:** `pipeline qa` checks `tests/golden/cases.yaml` (hand-checked prices) on the real build, and `pipeline push` is refused unless QA passed. That covers the data, not the site. No browser test.
- **Untested workflows:**
  - A person wants to look up a knee MRI at a nearby hospital and expects to see its cash and insurer prices on the map and in the list.
  - A person wants to copy the prices for AI and expects the copied text to hold the visible hospitals and prices.
  - A person wants to compare two hospitals for one procedure and expects both prices side by side.
  - A person wants to open a shared link and expects the same view: procedure, place and filters.
- **Work:**
  - (S) Rename the Python and JS test steps into one `Unit tests` job.
  - (M) Unit tests for `build.py`, `pack.py`, `estimate.py` and `ingest.py` parsing, on small fixture files.
  - (M) Move pure logic out of `web/app.js` (search, filters, URL state, formatting) into modules with `node --test` tests.
  - (M) An `End-to-end tests` job: build a small region with `pipeline` on fixtures, serve `web/`, and drive the workflows above in Chrome. Use `phone-check.mjs`'s Chrome-over-pipe harness, which needs no new dependency. Make `pipeline push` require it.

### pe-tracker (Who Owns It?)
- **Unit tests:**
  - `tests/test_sitemap.py` has 5 tests, but **CI never runs them**: `ci.yml` runs only `node --test tests/*.test.js`.
  - `ai-copy.test.js` has 7 tests.
  - Untested: `scrape.py`, `classify.py`, `build.py`, `cms.py`, `closure.py`, `nppes.py`, `candidates.py`, `geocode.py`, `web/app.js` (1,104 lines).
- **E2E:** none. `pipeline push` has no gate.
- **Untested workflows:**
  - A person wants to look up who owns a clinic near them and expects to see its private-equity owner and the source.
  - A person wants to filter the map to one owner and expects to see only that owner's clinics.
  - A person wants to copy a clinic's ownership for AI and expects the owner chain and its sources.
- **Work:**
  - (S) Add the Python unittest step and name the job `Unit tests`.
  - (M) Fixture tests for `classify.py`, `closure.py`, `candidates.py` and `build.py`.
  - (M) An E2E job like healthcare-map's, and make `pipeline push` refuse to run without it.

### opt-out-kit (Exnay)
- **Unit tests:** strong.
  - 759 Swift package tests: OptOutKitCore and AssistedRunLogic.
  - `tools/tests`: 15 Python files.
  - `tools/pagescripts/test`: 9 JS files in a headless DOM.
  - Live tests (Spokeo, web views) skip unless `OPTOUT_LIVE=1`. `test_fetcher.py` mocks `urlopen`.
  - **Too slow:** `Mac package tests` takes 6m11s median, 6m45s on the latest run. The whole CI run takes 12.5 min. About 85 waits or sleeps in the package tests are worth a look.
- **E2E:** yes, and well written.
  - 130 UI tests named as workflows ("testSolveAndSendFillsTheFormWaitsForMyCheckThenSendsAndMovesOn"), run against a fixture catalog of brokers.
  - The `Integration` workflow runs them on a release, on a push to `integration/**`, and weekly. It is named `Integration`, not `End-to-end tests`.
  - `tools/release_gate.py` gates the App Store on it, but **TestFlight only needs CI** (`release_testflight.sh`, `--for testflight`).
- **Untested workflows:** few. Gaps worth checking: a person wants to edit their profile after a run and expects the queue to use the new details (`ProfileEditorUITests` covers editing only), and a person wants to restore after reinstalling and expects their sites' status back.
- **Work:**
  - (M) Split the package tests: a Linux `swift test` for OptOutKitCore logic that doesn't need Apple frameworks, with the slow cases moved to Integration. Name the job `Unit tests` and get it under 5 minutes.
  - (S) Rename the `Integration` job to `End-to-end tests`.
  - (S) Make `release_testflight.sh` wait for it too (rule 26). This is the owner's call on speed: the UI run takes about 17 minutes.

### el-pie / flasher (El Pie)
- **Unit tests:**
  - 16 files in FlasherTests, run with `xcodebuild test` **in an iPhone simulator**.
  - On GitHub: the last 6 runs on main never got a machine. The one run that did (Dec 22) failed after 27m50s on the unit test step.
  - The suite includes slow audits (`MoodRulesAuditTests`, `MexicanWordsAuditTests`). `scripts/test-integration.sh` already treats those as slow.
  - Data files with no test named after them: `DrillSession`, `MoodEngine` (771 lines), `MoodMapRules`, `SpanishRules`, `SubjunctiveRules`, `DrillVerbList`, `VerbFormTable`. Some may be covered indirectly.
- **E2E:**
  - 52 UI tests in `AppFlowUITests` and `TranslateCopyUITests`, written as workflows ("testStudySessionMissingAWordThenTypingItToContinue").
  - Not in CI. `scripts/test-integration.sh` runs them by hand before App Store review. TestFlight waits only for the unit tests.
- **Untested workflows:**
  - A person wants to finish a drill session and expects their progress and streak saved on the next launch.
  - A person wants to work through a Mood Map lesson and expects it marked done.
- **Work:**
  - (L) Move the language logic (`Flasher/Data`) into a Swift package that `swift test` runs on Linux without a simulator, and name that job `Unit tests`. Move the audits to E2E.
  - (S) Add an `End-to-end tests` job (macOS, on demand and on release) that runs FlasherUITests, and make the TestFlight routine wait for it.
  - (S) Fix `docs/TESTING.md`: the repo is public and has CI.

### banana-bucks / spend (BananaBucks)
- **Unit tests:** none.
  - Untested logic: `Models.swift`, `EventLog.swift` (636 lines), `CloudSync.swift` (308), `Saga.swift`, `SadBanana.swift`.
  - CI only lints and builds (Build 71s, macOS, sometimes gets no machine).
- **E2E:** none.
- **Untested workflows:**
  - A person wants to log an expense and expects the budget to go down by that amount.
  - A person wants to start a trip budget and expects expenses to be grouped under it.
  - A person wants to use the app on a second device and expects the same entries after CloudKit sync.
- **Work:**
  - (M) Move Models, EventLog and the budget math into a Swift package with Linux `Unit tests`.
  - (M) A few UI tests for the workflows above, in an `End-to-end tests` job before TestFlight.

### ai-detection-law (AI Detection for Court Filings)
- **Unit tests:**
  - 8 tests in `test_text`, `test_model` and `test_calibrate`, run as `test (3.11)` and `test (3.13)`, 22s each.
  - Untested: `fad/grammar.py` (needs spaCy), `fad/editlens.py` (needs a gated Hugging Face model and a token, which is right to keep out of unit tests), and `scripts/score.py`, the tool people run.
- **E2E:** none.
- **Untested workflows:** a person wants to score a folder of filings (`python scripts/score.py models/detector.json filings/ --csv out.csv`) and expects a CSV with a score per filing and a group estimate.
- **Work:**
  - (S) Rename the job to `Unit tests`, with a matrix name like `Unit tests (3.13)`.
  - (S) Unit-test `score.py`'s group estimate on fixed feature vectors.
  - (M) An on-demand `End-to-end tests` job that installs the README's Quick start (spaCy model included) and scores two sample filings, one human and one AI. "Try it out" should point at a commit where it passed.

### credit-card-archive (Card Benefits)
- **Unit tests:** none.
  - Untested: `tools/extract.js`, `validate.js`, `history.js`, `benefit-history.js`, `build-catalog.js`, `lib.js`, `common.js`, and the page logic in `index.html`.
  - The `Lint` job runs ESLint, html-validate and the like (21s) but no tests. The weekly `Update card data` job reads live sites for 47 min, which is right to keep out of unit tests.
- **E2E:** none. It publishes on push.
- **Suggested smoke set:**
  1. A person wants to search for a card by bank and expects to see its benefits and annual fee.
  2. A person wants to open a card's history and expects to see past changes with dates.
- **Full E2E also:**
  - A person wants to open the status page and expects each source's last check.
  - A person wants to suggest a correction and expects the issue form with the card filled in.
- **Work:**
  - (M) `node --test` unit tests for `extract`, `validate`, `history` and `lib` on saved snapshot fixtures.
  - (S) A `Smoke tests` job for the smoke set: built `dist/` plus Chrome.
  - (S) A nightly `End-to-end tests` job.

### green-card-helper (Green Card Reminders)
- **Unit tests:**
  - GreenCardCore has 7 test files: deadlines, naturalization, location rules, reminder location, geography, dates. Good coverage of the core.
  - Untested: the app layer (`Store.swift`, `NotificationScheduler.swift`, `LocationMonitor.swift`).
  - CI's `Unit tests and app build` (macOS) **got no machine in any of its 8 runs**, so the unit tests have never passed on GitHub.
- **E2E:** none.
- **Untested workflows:**
  - A person wants to enter their green card date and expects the naturalization filing date and a reminder.
  - A person wants to log a trip abroad and expects a warning as it nears 6 months.
  - A person wants to leave the country and expects a reminder to carry their card.
- **Work:**
  - (S) A Linux `Unit tests` job running `swift test --package-path GreenCardCore`. It imports only Foundation.
  - (S) Keep the app build as its own job.
  - (M) Pull the scheduling decisions in `NotificationScheduler` and `LocationMonitor` into GreenCardCore and test them.
  - (M) UI tests for the workflows above in an `End-to-end tests` job before TestFlight.

### bill-checker (Bill Checker)
- **Unit tests:**
  - BillCore has 5 files: parser, checks, prices, letters, and sample bills. `SampleBillTests` runs the whole analysis on sample PDF and PNG bills.
  - Offline: prices come from a fixture.
  - Untested: `AppModel.swift` and the views.
  - `Test: BillCore (macOS)` passed once on main, in 40s. Most runs got no machine.
- **E2E:** partial. The sample bills test the pipeline end to end, but not the app.
- **Untested workflows:**
  - A person wants to photograph a hospital bill and expects the overcharges listed with fair prices.
  - A person wants a dispute letter and expects one filled in with their bill's items.
- **Work:**
  - (M) Name the job `Unit tests` and move it to Linux: guard the `CoreGraphics` import in `TextReader.swift`, add `FoundationNetworking` for `Prices.swift`, and keep the scan and PDF tests in a macOS job.
  - (M) UI tests for the two workflows in `End-to-end tests` before TestFlight.

### benefits-finder (Benefits Finder)
- **Unit tests:**
  - Site: `golden.test.mjs` (golden households from PolicyEngine), `programs`, `site` (checks the built pages), `engine-strings`. 11s.
  - Swift: `GoldenTests` and `RulesTests` (41–68s when it gets a machine).
  - `testAPIRequestCarriesNoIdentifiers` builds a request to localhost and sends nothing.
  - Untested: `site/app.js` (427 lines) and `App/Sources/AppModel.swift`.
- **E2E:** none. The site publishes on push.
- **Suggested smoke set:**
  1. A person wants to enter their household (state, size, income) and expects SNAP and tax credit estimates.
  2. A person wants to open a program page and expects its rules and an apply link for their state.
- **Full E2E also:**
  - The same household in Spanish, with the same numbers.
  - The calculator never puts answers in the address.
  - The app gives the same estimate as the site for one household.
- **Work:**
  - (S) Name the site job `Unit tests`.
  - (S) Run the BenefitsKit tests on Linux, after adding a `FoundationNetworking` import for `PolicyEngineAPIEngine`.
  - (S) `Smoke tests` in Chrome.
  - (M) A nightly `End-to-end tests` job, plus app UI tests before TestFlight.

### drug-price-check (Drug Price Check)
- **Unit tests:** good, 9 files covering the core, data, forms, group, history, Medicare, site, supply and trend logic. 7s, offline.
- **E2E:** none. It publishes on push.
- **Suggested smoke set:**
  1. A person wants to search for atorvastatin and expects each strength once, with the price for 30 tablets.
  2. A person wants to open the drug page, choose their state and Medicare plan, and expects their plan's price, with the copay kept out of the address.
- **Full E2E also:**
  - Copy for AI holds the table and the page address.
  - The Cost Plus link opens their search.
  - The price trend shows.
- **Work:**
  - (S) Rename the job to `Unit tests`.
  - (S) `Smoke tests` in Chrome.
  - (S) A nightly `End-to-end tests` job.

### power-plan-check (Power Plan Check)
- **Unit tests:** `lib/` (EFL reading, cost, verdict, guide, offers, Ohio, Illinois) is well tested, 7s.
- **Untested:** `site/app.js` (1,200 lines: the form, ranking display, "What can I change?") and `tools/build-data.js`.
- **E2E:** none. It publishes on push.
- **Suggested smoke set:**
  1. A person in Texas wants to pick their delivery company and typical usage and expects the best plan, up to three alternatives, and "Should I switch?".
  2. A person in Ohio wants to know whether any offer beats the price to compare and expects a yes or no in dollars.
- **Full E2E also:**
  - Twelve months of usage changes the ranking.
  - A co-op area says it has no choice.
  - Copy for AI with "Include my numbers" off leaves usage out.
  - The address keeps choices but never usage.
- **Work:**
  - (S) Rename the job to `Unit tests`.
  - (M) Pull the view logic out of `site/app.js` into `lib/` with tests.
  - (S) `Smoke tests`.
  - (S) A nightly `End-to-end tests` job.

### useful-ai-lab (this site)
- **Unit tests:** `tests/kit.test.js` (the AI-copy and url-state kit) and `tests/tools.test.js` (vendor-kit, phone-check sync), 7s.
- **Untested:** `render.js`, `build-pages.js` (only `--strict` runs) and `tools/audit-repos.js`. The phone check takes 102s.
- **E2E:** none. It publishes on push.
- **Suggested smoke set:**
  1. A person wants to open a project from the homepage and expects its page with the "Check it with AI" buttons, and Copy filling the clipboard.
  2. A person wants to read a page in Spanish and expects the Spanish page with nav and links intact.
- **Full E2E also:** old `/#slug` links land on the project page, and every project page's links resolve within the site.
- **Work:**
  - (S) Rename `Scripts parse, site builds clean` to `Unit tests`.
  - (S) Add `render.js` tests: `auditPrompt` and a project with and without `live`.
  - (S) `Smoke tests`.
  - (S) A nightly `End-to-end tests` job.
  - The shared harness could live in `tools/` beside `phone-check.mjs`, for the other sites to call like `lab-site-checks.yml`.

## Recommended order

1. **Decide on the admin bypass** (owner). Without that decision, "blocks merging" applies only to pull requests.
2. **Rename the existing fast test jobs to `Unit tests` and make them required** (S each). This covers drug-price-check, power-plan-check, useful-ai-lab, benefits-finder (site), ai-detection-law, healthcare-map, and pe-tracker (also add its missing Python step).
3. **Move the Swift core packages' tests to Linux**, which ends the waits for a Mac: green-card-helper (S), benefits-finder (S), bill-checker (M).
4. **A shared site smoke harness in this repo** (M, once), then `Smoke tests` for the five push-to-publish sites (S each), then nightly `End-to-end tests` that open an issue when they fail.
5. **Gate TestFlight on E2E:** rename opt-out-kit's Integration job and add it to the TestFlight gate (S), and add el-pie's UI test job (S).
6. **Speed up unit tests that are too slow:** split opt-out-kit's package tests (M), and move el-pie's logic out of the simulator (L).
7. **Unit tests where there are none:** credit-card-archive (M), banana-bucks (M).
8. **E2E for the pipelines** (M each): healthcare-map and pe-tracker, with `pipeline push` waiting for them.
9. **App UI tests** for green-card-helper, bill-checker, benefits-finder and banana-bucks (M each).
