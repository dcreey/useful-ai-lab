// Useful AI Lab — project data.
// This is the only file you need to edit to add or update a project.
// It is plain JavaScript (not JSON) so the site works when opened straight
// from disk (file://) with no server, build step, or fetch.
//
// Fields
//   slug        short id, used in the URL (#exnay)
//   name        display name
//   tagline     one line: what it does for a person
//   description a few sentences
//   status      idea | research | prototype | building | beta | live | paused
//   updated     YYYY-MM-DD of the last real progress
//   platform    e.g. "iPhone", "Web", "Data"
//   principles  any of: free, open-source, no-server, on-device, private, public-data
//   cost        { tier: "free" | "low", note: "what it costs to run, and why" }
//   credit      optional: who made it, when that's someone else. Shown as "By Riva Reed"
//   method      how AI was used to make it: { summary: "one line", steps: ["...", "..."] }
//               Every project has one. Say what AI did, what people checked, and
//               where AI is deliberately not used.
//   next        the next milestone
//   links       [{ label, url }] — only public URLs. Leave empty if private.
//   support     ways people can help: [{ label, url, text }]. url is optional.
//               Shown under "How to support", after the sponsor link.
//   sponsor     set to false to leave off the site-wide sponsor link
//               (for projects someone else made, e.g. BananaBucks)
//   log         [{ date, text }] — progress notes, newest first

window.SITE = {
  title: "Useful AI Lab",
  mission: "Making AI useful for as many people as possible.",
  // Where people can suggest ideas or reach you. Leave "" to hide the link.
  // Examples: "https://github.com/you/useful-ai-lab/issues/new", "mailto:hello@example.org"
  suggestUrl: "",
  sourceUrl: "",
  // Your GitHub Sponsors page, e.g. "https://github.com/sponsors/dcreey".
  // Leave "" until Sponsors is approved; the sponsor link stays hidden until then.
  sponsorUrl: "https://github.com/sponsors/dcreey"
};

window.PROJECTS = [
  {
    slug: "exnay",
    name: "Exnay: Opt Out Kit",
    tagline: "Get your personal data out of data brokers, from your phone.",
    description:
      "An iPhone app that knows about 830 data brokers, works out the best way to opt out of each, does as much of it as it can on the phone, and walks you through the rest. No account, no server, no analytics, no ads. What you enter stays encrypted on your phone and goes only to the broker you opt out of. Supports California's DROP and Global Privacy Control, in English, French, Spanish and German.",
    status: "building",
    updated: "2026-12-08",
    platform: "iPhone",
    principles: ["free", "open-source", "no-server", "private"],
    cost: { tier: "free", note: "Runs entirely on the phone. MIT licensed." },
    method: {
      summary: "Claude Code wrote the app and the tools that build its broker directory. No AI runs inside the app.",
      steps: [
        "Built with Claude Code: 384 of 391 commits were written together with Claude (Sonnet and Opus).",
        "The directory of about 830 brokers is built by scripts, not by hand: they start from US state broker registries, then crawl each site's opt-out form and record what they find and when.",
        "Instruction files for the AI (AGENTS.md, CLAUDE.md) and a written set of principles keep every change consistent: never solve a human check, never give legal advice, never send data anywhere but the broker.",
        "Unit and interface tests check each change before it ships."
      ]
    },
    next: "",
    support: [
      { label: "Report a broken opt-out", url: "https://github.com/dcreey/opt-out-kit/issues", text: "Brokers change their forms often. Tell us which one stopped working." },
      { label: "Help with the code or data", url: "https://github.com/dcreey/opt-out-kit", text: "The broker list and state rules are plain files anyone can improve." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/opt-out-kit" }],
    log: [
      { date: "2026-12-08", text: "Daily opt-out queue, form filling, email opt-outs and optional automatic re-sends." }
    ]
  },
  {
    slug: "medical-cost-map",
    name: "Medical Cost Map",
    tagline: "See what medical care costs on a map, in everyday words.",
    description:
      "A free website that shows what care costs, from region to city down to a single hospital. Search for \"having a baby\" or \"mammogram\" and see prices at a glance. Built only from public data: the prices hospitals and insurers are required to publish, plus public CMS and Medicare datasets. The goal is that anyone, of any income or background, understands it immediately.",
    status: "building",
    updated: "2026-10-19",
    platform: "Web + data",
    principles: ["free", "no-server", "public-data"],
    cost: { tier: "low", note: "A data pipeline turns price files into a static dataset served from cloud storage. No app server." },
    method: {
      summary: "AI builds the data pipeline and turns everyday words into billing codes. It never produces a price.",
      steps: [
        "Built with Claude Code: 66 of 67 commits were written together with Claude.",
        "The pipeline Claude wrote reads hospitals' published price files, which come in many shapes, and turns them into one static dataset.",
        "Design: a language model maps everyday searches (\"having a baby\") to the right billing codes, or asks one clarifying question (vaginal birth or planned C-section?).",
        "Rule: numbers come from published data, never from AI."
      ]
    },
    next: "",
    support: [
      { label: "Pass it on", text: "Share it with someone facing a medical bill." }
    ],
    links: [],
    log: [
      { date: "2026-10-19", text: "Pipeline ingests hospital price files for one metro (Chicago) and builds a national static dataset." }
    ]
  },
  {
    slug: "pe-tracker",
    name: "PE Tracker",
    tagline: "Is that business independent, a chain, or private-equity owned?",
    description:
      "A free map showing whether local businesses are independently owned, part of a corporate chain, or backed by private equity, filterable by industry. Uses public records only. Every source maps into one schema, so adding an industry means adding a source, not changing the app. Pilot region: Illinois.",
    status: "building",
    updated: "2026-10-08",
    platform: "Web + data",
    principles: ["free", "no-server", "public-data"],
    cost: { tier: "low", note: "Static site and data files on cloud storage. No app server." },
    method: {
      summary: "Claude Code built the public-records pipeline. A low-cost AI classifier is planned only where no registry exists.",
      steps: [
        "Built with Claude Code: all 52 commits were written together with Claude.",
        "Where ownership is on record, such as nursing homes in CMS data, classification uses that data directly, with no AI at runtime.",
        "Plan for dentists and vets, which have no ownership registry: read each practice's website and have a low-cost language model classify it, tested first on a small Illinois sample with free tools."
      ]
    },
    next: "",
    support: [
      { label: "Pass it on", text: "Share it with someone choosing a nursing home, dentist or vet." }
    ],
    links: [],
    log: [
      { date: "2026-10-08", text: "Illinois pilot: fetch, geocode, classify and build pipeline; nursing homes first." }
    ]
  },
  {
    slug: "el-pie",
    name: "El Pie",
    tagline: "Learn Spanish vocabulary, with a focus on Mexican idioms.",
    description:
      "A flashcard app for Spanish vocabulary, especially Mexican idioms, phrases and terms. Includes an offline rules engine that points out Spanish mistakes in the Translate tab and dictionary search. It collects nothing and talks to no external services. Anyone can use, reuse and modify it.",
    status: "live",
    updated: "2026-12-09",
    platform: "iPhone",
    principles: ["free", "open-source", "on-device", "private"],
    cost: { tier: "free", note: "Fully offline. No services to pay for." },
    method: {
      summary: "Claude Code built the app and researched the Spanish behind it. Tests check the content; no AI runs in the app.",
      steps: [
        "Built with Claude Code: 85 of 96 commits were written together with Claude.",
        "Claude researched how Mexican Spanish differs from Spain's, and the notes and sources are kept in the repository.",
        "Word lists and practice sentences were generated once by scripts, then reviewed, and data tests check them on every build.",
        "Some grammar judgements are Claude's and haven't yet been checked by a native speaker. The docs say which."
      ]
    },
    next: "",
    support: [
      { label: "Rate it on the App Store", url: "https://apps.apple.com/us/app/el-pie/id6763797810?action=write-review", text: "Ratings help other learners find it." },
      { label: "Check the Spanish", url: "https://github.com/dcreey/flasher/issues", text: "Native speakers especially: report a wrong word, idiom or grammar rule." }
    ],
    links: [
      { label: "App Store", url: "https://apps.apple.com/us/app/el-pie/id6763797810" },
      { label: "Source on GitHub", url: "https://github.com/dcreey/flasher" }
    ],
    log: [
      { date: "2026-12-09", text: "Offline Spanish checker added; unit and end-to-end test suites for TestFlight." },
      { date: "2026-11-18", text: "Version 1.13 on the App Store." }
    ]
  },
  {
    slug: "bananabucks",
    name: "BananaBucks",
    tagline: "A trip budget you share with friends, in any currency.",
    description:
      "Track what you spend on a trip together. Expenses in any currency are converted with free exchange rates that are cached on the phone, so saving one never waits on the network. Share a trip with friends through iCloud, spread costs across every day of a trip, and set up repeating expenses. When a week closes, the trip gets a short piece of real history about a place you visited, from Wikipedia. In English and Spanish. It must cost nothing to run: no servers, no paid APIs.",
    status: "live",
    updated: "2026-11-18",
    platform: "iPhone",
    credit: "Riva Reed",
    principles: ["free", "no-server", "private"],
    cost: { tier: "free", note: "iCloud for sync and sharing, a free exchange-rate feed, Wikipedia's public API and Apple's on-device translation." },
    method: {
      summary: "Built with Claude Code under a written rule: the app must cost nothing to run, so no paid AI at runtime.",
      steps: [
        "All 50 commits were written together with Claude.",
        "The instructions file the AI reads starts with the cost rule: no servers, no paid APIs (AI models included), nothing with metered pricing.",
        "Where the app needs language, it uses free tools on the phone: Apple's on-device translation turns Wikipedia stories into Spanish."
      ]
    },
    next: "",
    sponsor: false,
    support: [
      { label: "Rate it on the App Store", url: "https://apps.apple.com/us/app/bananabucks/id6821101936?action=write-review", text: "Ratings help other travellers find it." }
    ],
    links: [{ label: "App Store", url: "https://apps.apple.com/us/app/bananabucks/id6821101936" }],
    log: [
      { date: "2026-11-18", text: "Version 1.3 on the App Store." },
      { date: "2026-11-17", text: "Shared trips through iCloud, multi-currency expenses and weekly place stories." }
    ]
  },
  {
    slug: "ai-court-filings",
    name: "AI and Self-Represented Court Filings",
    tagline: "How many people now go to court without a lawyer, with AI's help?",
    description:
      "Research into people who represent themselves in court (pro se) using AI to draft filings, built entirely on free public data. No court records whether a filing was written with AI, so the work ranks the signals that do exist, from a judge saying so to leftover chatbot text, and measures the trend. In federal civil cases, the share filed by a self-represented plaintiff rose from about 11–12% (2017–2021) to about 20% in 2026. A scan of 2,431 federal opinions found 491 likely cases, about 322 of them not in the main public database of AI-hallucination cases.",
    status: "research",
    updated: "2026-12-10",
    platform: "Research",
    principles: ["free", "no-server", "public-data"],
    cost: { tier: "free", note: "Free public data (Federal Judicial Center, GovInfo, a public case database), run on a laptop with Python." },
    method: {
      summary: "AI wrote the scripts that gather and search free court data. AI-text detectors were tested and found unreliable.",
      steps: [
        "Claude Code wrote the Python scripts that download free public data (Federal Judicial Center case records, GovInfo opinions, a public database of AI-hallucination cases) and search it.",
        "Signals were ranked from strongest (a judge's finding) to weakest (writing style), and the scan filters out common false matches, such as opinions that only cite other AI cases.",
        "Citations in filings were checked automatically against real opinions.",
        "Off-the-shelf AI-text detectors were tested on filings. One could not tell flagged filings from ordinary self-represented writing, which is a finding in itself."
      ]
    },
    next: "",
    support: [
      { label: "Pass it on", text: "Share it with legal aid groups, court staff or anyone helping people who represent themselves." }
    ],
    links: [],
    log: [
      { date: "2026-12-10", text: "First full run: signal ranking, federal trend statistics and an opinion scan." }
    ]
  }
];
