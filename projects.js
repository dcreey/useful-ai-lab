// Useful AI Lab — project data.
// This is the only file you need to edit to add or update a project.
// It is plain JavaScript (not JSON) so the site works when opened straight
// from disk (file://) with no server, build step, or fetch.
//
// Fields
//   slug        short id, used in the URL (#exnay)
//   name        display name
//   tagline     one line: what it does for a person
//   question    the one question the project tries to answer, as an everyday person would ask it (lab rule 36).
//               Shown on the card and at the top of the project's page. The build stops without it.
//   answer      the answer so far, in a sentence or two: what we know now and what we don't. Update it
//               when the project learns something. Required too.
//   description a few sentences: why the question is hard to answer today, and how the project goes about it
//   status      idea | research | prototype | building | beta | live | paused
//   statusNote  optional few words shown next to the stage, e.g. "Waiting for App Store review"
//   updated     YYYY-MM-DD of the last real progress
//   platform    e.g. "iPhone", "Web", "Data"
//   areas       which project areas it belongs to, by key from window.AREAS below: ["healthcare"].
//               The site's filter chips are these areas. A project can be in more than one.
//   principles  any of: free, open-source, no-server, on-device, private, public-data
//   cost        { tier: "free" | "low", note: "what it costs to run, and why" }
//   credit      optional: who made it, when that's someone else. Shown as "By Riva Reed"
//   method      how AI was used to make it: { summary: "one line", steps: ["...", "..."] }
//               Every project has one. Say what AI did, what people checked, and
//               where AI is deliberately not used.
//   next        the next milestone
//   goals       future goals, in plain words: ["...", "..."]. Shown under "Future goals".
//   live        optional URL of a working version people can use now. Shown as a
//               "See it live" button at the top of the project.
//   app         optional URL where people can install it (e.g. the App Store). Shown as a
//               "Get the app" button in the same place.
//   tryIt       optional URL for a tool people download and run themselves (no website or
//               app store), usually its GitHub repo. Shown as a "Try it out" button there.
//   links       [{ label, url }] — only public URLs. Leave empty if private.
//   support     ways people can help: [{ label, url, text }]. url is optional.
//               Shown under "How to support", after the sponsor link.
//   needsFunding optional: what money would pay for, in a sentence. Marks the project
//               "needs funding" on its card and puts this first under "How to support".
//   budget      optional cost estimate, shown under "How to support" when the project needs funding:
//               { title, items: [{ label, month } or { label, once }], margin, goal, goalNote, note }
//               margin = optional percent added on top of the subtotal, for error.
//               build = optional { time, tokens }: plain-language estimate of the rest of the build.
//               month = dollars per month (shown for a year as well), once = a one-time amount.
//   needsDeveloper optional: what a developer would take on, in a sentence. Marks the
//               project "needs a developer" the same way.
//   sponsor     set to false to leave off the site-wide sponsor link
//               (for projects someone else made, e.g. BananaBucks)
//   log         [{ date, text }] — progress notes, newest first

window.SITE = {
  title: "Useful AI Lab",
  mission: "Making AI useful for as many people as possible.",
  // Where people can suggest ideas or reach you. Leave "" to hide the link.
  // Examples: "https://github.com/you/useful-ai-lab/issues/new", "mailto:hello@example.org"
  suggestUrl: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml",
  sourceUrl: "https://github.com/dcreey/useful-ai-lab",
  // Where people can send a project they already built. Leave "" to hide the link.
  addProjectUrl: "https://github.com/dcreey/useful-ai-lab/issues/new?template=project.yml",
  // Your GitHub Sponsors page, e.g. "https://github.com/sponsors/dcreey".
  // Leave "" until Sponsors is approved; the sponsor link stays hidden until then.
  sponsorUrl: "https://github.com/sponsors/dcreey"
};

// Project areas: the filter chips on the site. key: label. Add one here before using it in a project.
window.AREAS = {
  healthcare: "Healthcare",
  immigration: "Immigration",
  privacy: "Privacy",
  legal: "Law and courts",
  learning: "Learning",
  money: "Money",
  developer: "Developer tools",
  ai: "AI tools"
};

window.PROJECTS = [
  {
    slug: "gcost",
    areas: ["developer", "ai"],
    name: "gcost",
    tagline: "See what a Google Cloud command will cost before you run it.",
    question: "How much will this cloud command cost me before I run it?",
    answer: "Google's published prices are enough to work it out for the commands gcost knows, right before they run. It covers one Google region so far. The bill itself is no help in time: in our test it took about 27 hours to show the full cost.",
    description:
      "Many cloud commands cost money, and nothing tells you how much before you run one: some charge for every file they touch, some for the data they read, and some by the hour until you delete what they made. For example, one storage backup of about 690,000 small files was billed $34 in a single day, and neither the person nor the AI agent running it saw that coming. gcost is a free command-line tool that sits in front of Google's own gcloud and bq commands. Right before a command runs, it works out the cost from Google's published prices, whether it copies files, queries data or starts a machine. If that goes over the budget you set, the command waits for your approval. It also lists what is still running and costing money. It is built especially for AI agents, which run these commands without seeing the cost: a small script puts gcost in front of each gcloud and bq command an agent runs. Machine and database prices cover one Google region (us-central1) so far, and gcost asks before creating anything it has no price for. Google's own budget alerts are no brake, because billing runs hours behind: in our 5-cent test, Google's request counts showed the uploads within 5 minutes, but its billing took about 27 hours to show the full cost.",
    status: "beta",
    updated: "2026-12-25",
    platform: "Command line",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "It uses Google's published prices, and its own price checks are free or cost a tiny fraction of a cent. It sends nothing about you or your files to us." },
    method: {
      summary: "AI researches Google's billing rules and writes the code; real test runs check its counts against Google's own records.",
      steps: [
        "Storage prices are read by a script from Google's official price list, and a weekly job opens a change when one moves. BigQuery, machine and database prices come from Google's pricing pages, each with its source and date.",
        "AI reads Google's documentation and writes down which charges each command causes, with a link to the page each rule came from.",
        "Small test runs check the tool's counts against Google's own count of requests, for each version of gcloud.",
        "People check the rules and approve any test that costs money; no AI service is used while the tool runs."
      ]
    },
    next: "Prices for more Google regions, graphics cards, and services such as Redis and Spanner.",
    goals: [
      "Price more of what Google Cloud charges for, in every region.",
      "Keep prices current automatically, at no cost to run.",
      "Cover storage on Amazon and Microsoft's clouds too."
    ],
    support: [
      { label: "Share a surprise bill", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us about a cloud command that cost more than you expected, so the tool catches it." },
      { label: "Pass it on", text: "Share it with developers and people who build AI agents." }
    ],
    tryIt: "https://github.com/dcreey/gcost",
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/gcost" }],
    log: [
      { date: "2026-12-25", text: "Version 0.2.0: gcost now prices BigQuery queries and commands that create machines, disks, clusters and databases, and checks each gcloud and bq command an AI agent runs, right before and after it. It also comes with a kill switch that can turn off billing for a project that runs over its budget; ours is still in trial mode, where it only sends alerts." },
      { date: "2026-12-25", text: "Measured how late cloud billing is with 1,000 empty files, about 5 cents: Google's request counts showed them within 5 minutes and gcost's 15-minute check within 7. The billed cost first moved, by one cent, after almost 8 hours, and took about 27 hours to show the full amount. It was one test, and the bill included other small charges." },
      { date: "2026-12-24", text: "Idea added after a $34 surprise bill. Work started." }
    ]
  },
  {
    slug: "green-card-helper",
    areas: ["immigration"],
    name: "Green Card Reminders",
    tagline: "Reminders and plain-language help for green card holders to stay on the right side of the rules.",
    question: "What do I have to do, and by when, to keep my green card?",
    answer: "The main rules are public, but easy to miss. A first version of the app is being tested, and we don't know yet how well its reminders work for people.",
    description:
      "Green card holders have rules most people only learn by accident: report a new address to the government within 10 days of moving, renew the card on time, file to remove conditions before a 2-year card runs out, and watch how long they spend abroad. This free app would remind people at the right moment, explain each step in plain words, and link to the official forms. Everything stays on the phone: no account, no server, nothing sent anywhere. It explains the rules but is not legal advice, and points to free legal help when a situation is complicated.",
    status: "building",
    statusNote: "First build in testing on TestFlight",
    updated: "2026-12-23",
    platform: "iPhone (in testing)",
    principles: ["free", "open-source", "no-server", "on-device", "private", "public-data"],
    cost: { tier: "free", note: "Reminders and records stay on the phone. Nothing to run." },
    method: {
      summary: "Planned: AI researches the rules from official sources, an immigration lawyer checks them, and no AI runs in the app.",
      steps: [
        "Claude researches each rule from official sources (US Citizenship and Immigration Services, the law itself, the State Department) and links every rule to its source.",
        "An immigration lawyer reviews the rules before the app is released.",
        "The app only explains and reminds. It never files anything for you or decides your case."
      ]
    },
    next: "",
    goals: [
      "Research every rule, pinned to its official source: address changes, card renewal, 2-year cards, travel, citizenship timing, Selective Service.",
      "Build a first version around the 10-day address-change reminder.",
      "Count days spent abroad and in the US, and show the earliest date to apply for citizenship.",
      "Start in English and Spanish, then add more languages.",
    ],
    support: [
      { label: "Take it on", url: "https://github.com/dcreey/useful-ai-lab/issues/new?title=I%27d%20like%20to%20build%20Green%20Card%20Helper", text: "Tell us a little about yourself and what you'd build first." },
      { label: "Share what was confusing", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "If you have a green card, tell us which rules caught you out." },
      { label: "Pass it on", text: "Share it with immigration lawyers and legal aid groups who could review the rules." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/green-card-helper" }],
    log: [
      { date: "2026-12-16", text: "Idea added." }
    ]
  },
  {
    slug: "bill-checker",
    areas: ["healthcare", "money"],
    name: "Bill Checker",
    tagline: "Check a medical bill for mistakes and overcharges before you pay it.",
    question: "Is my medical bill right?",
    answer: "We don't know yet how many mistakes a phone can catch on its own. A first version of the app is being tested.",
    description:
      "Medical bills are full of codes most people can't read, and mistakes are common: the same charge listed twice, a service you never got, a price far above what the hospital publishes. This free app would read a photo of your bill or your insurer's explanation of benefits on your phone, explain each line in plain words, and flag what looks wrong. Where Medical Cost Map has prices for that hospital, it would compare each charge to what insurers typically pay and the hospital's own cash price. Then it would help you ask for an itemized bill or write a dispute letter. Other bill apps exist, but they're closed and charge for the letters; this one would be free and open, and your bill would never leave your phone.",
    status: "building",
    statusNote: "First build in testing on TestFlight",
    updated: "2026-12-23",
    platform: "iPhone (in testing)",
    principles: ["free", "open-source", "no-server", "on-device", "private", "public-data"],
    cost: { tier: "free", note: "Reading the bill happens on the phone, and prices come from Medical Cost Map's public data files. Nothing to run." },
    method: {
      summary: "Planned: AI helps build the app and write the plain-language explanations of billing codes; no AI service sees your bill.",
      steps: [
        "Claude helps write the code and the plain-language explanation of each common billing code, linked to its official source.",
        "Text is read from the photo on the phone itself. The bill is never uploaded.",
        "Prices to compare against come from Medical Cost Map, which is built from the prices hospitals are required to publish.",
        "A medical billing advocate reviews the checks and the letter templates before release.",
        "The app flags what looks wrong and explains why. It never contacts the hospital or insurer for you."
      ]
    },
    next: "",
    goals: [
      "Read an itemized bill or explanation of benefits from a photo, on the phone.",
      "Explain every line in plain words and flag duplicate charges and math errors.",
      "Compare each charge with Medical Cost Map's prices for that hospital, where it has them.",
      "Write a request for an itemized bill and a dispute letter, ready to send.",
      "Start in English and Spanish."
    ],
    support: [
      { label: "Take it on", url: "https://github.com/dcreey/useful-ai-lab/issues/new?title=I%27d%20like%20to%20build%20Bill%20Checker", text: "Tell us a little about yourself and what you'd build first." },
      { label: "Share a billing mistake", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us what went wrong on a bill you got (leave out personal details), so the app checks for it." },
      { label: "Pass it on", text: "Share it with medical billing advocates and patient groups who could review the checks." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/bill-checker" }],
    log: [
      { date: "2026-12-22", text: "Idea added." }
    ]
  },
  {
    slug: "drug-price-check",
    areas: ["healthcare", "money"],
    name: "Drug Price Check",
    tagline: "See what a prescription should cost, and whether your copay is more than paying cash.",
    question: "Would I pay less for this prescription without my insurance?",
    answer: "Often you can tell for generic drugs, by comparing your copay with public prices, and a first version does that now. For brand-name drugs, hidden rebates mean nobody outside can say for sure.",
    description:
      "People often pay more for a prescription with their insurance than they would paying cash, and never know it. This free website would show what a drug should cost, from public prices: what pharmacies pay for it (Medicaid's weekly survey of pharmacy costs), what Medicare drug plans pay for it, and what a low-markup pharmacy like Cost Plus Drugs charges. You type in the copay your pharmacy quoted, and it tells you whether paying cash would be cheaper and where. Your own plan's prices aren't public, so you enter them yourself. Insurers are due to start publishing their drug prices in December 2027, and the site would add them when they do. It works best for generic drugs; for brand-name drugs the real price is hidden by rebates, and the site says so.",
    status: "prototype",
    updated: "2026-12-23",
    platform: "Website",
    live: "https://drug-prices.usefulailab.org",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "Public price lists turned into data files and refreshed by a free scheduled job. What you type stays in your browser." },
    method: {
      summary: "Planned: code turns public price lists into data files, AI helps write it, and a pharmacist checks the comparisons.",
      steps: [
        "Claude helps write the code that reads Medicaid's pharmacy cost survey and Medicare's drug plan prices, and matches drugs by name, strength and form.",
        "Every price shows where it came from and how old it is.",
        "A pharmacist reviews how drugs are matched and how cash prices are worked out before release.",
        "The copay you enter never leaves your browser. The site compares prices; it never tells you to stop taking a drug or to switch."
      ]
    },
    next: "",
    goals: [
      "Show what pharmacies pay for common generic drugs, updated every week.",
      "Compare a copay you enter with the cash price at low-markup pharmacies.",
      "Show what your Medicare drug plan pays, for people on Medicare.",
      "Add insurers' published drug prices when they're required, from December 2027."
    ],
    support: [
      { label: "Take it on", url: "https://github.com/dcreey/useful-ai-lab/issues/new?title=I%27d%20like%20to%20build%20Drug%20Price%20Check", text: "Tell us a little about yourself and what you'd build first." },
      { label: "Share a price you paid", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us a drug where your copay was more than the cash price, so we can test against it." },
      { label: "Pass it on", text: "Share it with pharmacists who could check how prices are compared." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/drug-price-check" }],
    log: [
      { date: "2026-12-23", text: "A first working version is live, built from public data." },
      { date: "2026-12-22", text: "Idea added." }
    ]
  },
  {
    slug: "benefits-finder",
    areas: ["money"],
    name: "Benefits Finder",
    tagline: "Find the public benefits and tax credits you qualify for, privately, on your phone.",
    question: "What help can my family get, and how do we ask for it?",
    answer: "The rules for many programs already exist as open code, so an app can check them privately on a phone. A first version is being tested. Only the agency that runs a program can say for sure whether you qualify.",
    description:
      "Many people who qualify for public benefits never claim them, often because they don't know they qualify: food assistance (SNAP), Medicaid, health insurance subsidies, tax credits like the Earned Income Tax Credit, help with heating bills. This free app would ask a few questions about your household and show what you likely qualify for, roughly how much it's worth, and how to apply. The eligibility rules would come from PolicyEngine, a nonprofit's open-source model of US tax and benefit rules for every state, so they're kept up to date by people who track the law. The goal is to work everywhere in the US and keep your answers private, on your phone. MyFriendBen, an open-source screener that also uses PolicyEngine, already does this on the web in a few states.",
    status: "building",
    statusNote: "First build in testing on TestFlight",
    updated: "2026-12-23",
    platform: "iPhone (in testing)",
    principles: ["free", "open-source", "no-server", "on-device", "private", "public-data"],
    cost: { tier: "free", note: "The rules come from PolicyEngine's open-source model. Your answers stay on the phone. Nothing to run." },
    method: {
      summary: "Planned: PolicyEngine's open-source rules decide eligibility, AI helps build the app, and no AI decides what you qualify for.",
      steps: [
        "Eligibility and amounts come from PolicyEngine's open-source rules, not from AI.",
        "Claude helps write the app and the plain-language explanation of each benefit, linked to the official program page.",
        "Results are estimates. The app shows how each one was worked out and points to the official application.",
        "Benefits counselors review the questions and explanations before release."
      ]
    },
    next: "",
    goals: [
      "Run PolicyEngine's rules on the phone so answers never leave it, or explain clearly what is sent if that isn't possible.",
      "Ask as few questions as possible, in plain words.",
      "Show what each benefit is worth and link to the official way to apply.",
      "Start in English and Spanish."
    ],
    support: [
      { label: "Take it on", url: "https://github.com/dcreey/useful-ai-lab/issues/new?title=I%27d%20like%20to%20build%20Benefits%20Finder", text: "Tell us a little about yourself and what you'd build first." },
      { label: "Pass it on", text: "Share it with benefits counselors and community groups who could review the questions." }
    ],
    links: [
      { label: "Source on GitHub", url: "https://github.com/dcreey/benefits-finder" },
      { label: "PolicyEngine (the rules it would use)", url: "https://policyengine.org" },
      { label: "MyFriendBen (an open-source screener on PolicyEngine)", url: "https://www.myfriendben.org" }
    ],
    log: [
      { date: "2026-12-22", text: "Idea added." }
    ]
  },
  {
    slug: "power-plan-check",
    areas: ["money"],
    name: "Power Plan Check",
    tagline: "See what an electricity plan will really cost you, based on how much power you actually use.",
    question: "Which electricity plan would really cost me the least?",
    answer: "It depends on how much power you use each month, so the plan with the lowest advertised price often isn't the cheapest. A first version works it out from your own usage.",
    description:
      "In states where you can pick who sells you electricity, the offers are built to look cheaper than they are. In Texas, many of the plans that look cheapest only reach that price if you use almost exactly 1,000 kWh in a month, thanks to a bill credit; in a month just under that, the same plan can cost three times as much per kWh. In most other states, people who switch away from their utility's standard rate pay more than they would have, on average: hundreds of millions of dollars a year in Massachusetts and Illinois alone, by those states' own figures. This free website would keep an up-to-date, open database of every plan's real terms, from each plan's official facts label in Texas and from the states' own comparison sites and utilities' standard rates elsewhere. You enter your monthly usage, and it works out what each plan would cost you over a year. Like Card Benefits, it would also hand the data to the AI chat of your choice, so you can ask questions about your own situation.",
    status: "prototype",
    updated: "2026-12-23",
    platform: "Website",
    live: "https://power-plans.usefulailab.org",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "A free scheduled job refreshes the plan data from public sources. Your usage stays in your browser." },
    method: {
      summary: "Planned: code collects plans from official sources, AI helps write it, and people check how prices are worked out.",
      steps: [
        "Claude helps write the code that collects plans from official sources: Texas's Power to Choose list and each plan's facts label, and other states' comparison sites and utilities' standard rates.",
        "Each plan's terms are stored as data (monthly fees, rates, bill credits and when they apply, delivery charges), with a link to the document they came from.",
        "People check the terms read from a sample of facts labels every time the data is refreshed.",
        "Your usage never leaves your browser unless you choose to send it to an AI chat yourself."
      ]
    },
    next: "",
    goals: [
      "Texas first: every plan on Power to Choose, priced from its facts label, refreshed every week.",
      "Work out a year's cost from your own monthly usage, which Texans can download free from Smart Meter Texas.",
      "Add every utility's standard rate in the other states with choice, and flag offers that cost more.",
      "Add other states' offers, starting with Massachusetts and Pennsylvania.",
      "Hand the data to an AI chat of your choice to ask about your own situation."
    ],
    support: [
      { label: "Take it on", url: "https://github.com/dcreey/useful-ai-lab/issues/new?title=I%27d%20like%20to%20build%20Power%20Plan%20Check", text: "Tell us a little about yourself and what you'd build first." },
      { label: "Share a plan that surprised you", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us about an electricity bill that was higher than the plan promised." },
      { label: "Pass it on", text: "Share it with consumer advocates and utility consumer offices who could check how prices are worked out." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/power-plan-check" }],
    log: [
      { date: "2026-12-23", text: "A first working version is live, built from public data." },
      { date: "2026-12-22", text: "Idea added." }
    ]
  },
  {
    slug: "bank-security-index",
    areas: ["money", "privacy"],
    name: "U.S. Bank Cybersecurity Readiness Index",
    tagline: "Compare how well U.S. banks protect your account from takeover, beyond simple passkey and 2FA checkboxes.",
    question: "How well does my bank actually protect my account from being taken over?",
    answer: "Public checks can already measure a bank's email, web and encryption hygiene, and open datasets list which login options banks offer. We haven't scored any banks yet, and we don't know how many actually let you turn off weak fallbacks or lock down transfers until we check them.",
    description:
      "Most security trackers treat bank login protection as a simple yes-or-no checkbox, like whether a bank supports passkeys. In practice, your account is only as strong as its weakest path in: a strong login option means far less if an attacker can still fall back to text-message codes, guessable recovery questions, or unguarded outbound transfers. Meanwhile, regulatory exams and commercial cyber ratings aren't built for everyday customers. This free, open-source index would score U.S. banks from 0 to 100 on observable account-protection hygiene across six standards-backed areas: login strength and whether weak fallbacks can be disabled, account recovery and transfer lockdowns, email anti-phishing checks, web and encryption hygiene, tokenized open banking, and public vulnerability disclosure. Each bank would be tracked by its official FDIC and Federal Reserve IDs, with every fact kept in one of three clear evidence tiers—strictly passive public scans, verbatim-quoted public policies, or reviewer-checked customer reports—and unknown details left blank rather than guessed. Banks and customers could submit documented corrections, and the site would state clearly that it measures observable customer-facing protections, not a bank's internal security team or overall safety.",
    status: "idea",
    updated: "2026-12-28",
    platform: "Website and open data (planned)",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "A static website and data files refreshed by free scheduled GitHub jobs, using strictly passive public checks and open datasets." },
    method: {
      summary: "Planned: AI extracts cited facts from public bank pages and drafts plain-language gap summaries; deterministic rules calculate every score, and AI never guesses missing policies.",
      steps: [
        "Scheduled, strictly passive scans inspect public DNS, email anti-phishing records (SPF, DKIM, DMARC, BIMI), HTTPS and security headers, encryption and post-quantum key exchange, and /.well-known/ security files—never probing logins or private portals.",
        "Open, license-clean feeds (2FA Directory, Passkeys Directory, Dashlane passkeys resources, disclose.io, and bounty-targets-data) provide baseline data with attribution, matched to official FDIC and Federal Reserve IDs.",
        "AI helps extract security claims from banks' public help centers and policy pages, rejecting any claim without an exact source URL, a verbatim quote and a date; a person reviews every change before it is published.",
        "Account-holder reports on behind-the-login controls (such as disabling SMS fallback or locking down transfers) sit in a separate evidence tier and require redacted screenshots or step-by-step notes reviewed by a person.",
        "A deterministic, unit-tested scoring engine computes the 0–100 score and weakest-link caps directly from the verified data, and never uses AI to score a bank or fill in unknown policies from memory."
      ]
    },
    next: "",
    goals: [
      "Finalize the bank data schema, standards-backed rubric (NIST SP 800-63B-4, OWASP ASVS 5.0, RFC 9989, RFC 9116, FDX) and weakest-link downgrade tests.",
      "Seed 20 to 30 major U.S. retail and online-only banks from the FDIC BankFind API, combined with licensed open datasets and automated passive scans.",
      "Launch a fast, sortable static website showing each bank's best login factor beside its strictest enforceable policy, evidence tiers, verbatim citations and plain-English gap summaries.",
      "Open a documented right-of-reply and community submission workflow for bank security teams and account holders.",
      "Expand in Phase 2 to U.S. credit unions, regional banks and major brokerages (including transfer and ACATS lockdowns), plus historical trendlines and downloadable open snapshots."
    ],
    support: [
      { label: "Take it on", url: "https://github.com/dcreey/useful-ai-lab/issues/new?title=I%27d%20like%20to%20build%20U.S.%20Bank%20Cybersecurity%20Readiness%20Index", text: "Tell us a little about yourself and which part you'd build first." },
      { label: "Suggest a bank or check", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us which U.S. banks to include first, or a security gap you've run into." },
      { label: "Pass it on", text: "Share it with security researchers and consumer advocates who could review the rubric." }
    ],
    links: [
      { label: "FDIC BankFind Suite (official bank registry)", url: "https://banks.data.fdic.gov" },
      { label: "2FA Directory (CC-BY-4.0 open MFA dataset)", url: "https://2fa.directory" },
      { label: "Passkeys Directory (CC-BY-4.0 open passkey dataset)", url: "https://whynopasskeys.com" },
      { label: "disclose.io (CC0 vulnerability disclosure database)", url: "https://disclose.io" },
      { label: "MDN HTTP Observatory (passive web header checks)", url: "https://developer.mozilla.org/en-US/observatory" }
    ],
    log: [
      { date: "2026-12-28", text: "Idea added." }
    ]
  },
  {
    slug: "claim-structure-lab",
    areas: ["ai", "learning"],
    name: "Claim Structure Lab",
    tagline: "See how a claim is argued, without being told whether it's true.",
    question: "How can I tell a real cover-up from a conspiracy theory?",
    answer: "We don't know yet whether the way a claim is argued is enough to tell. The first test is whether different people mark the same claim the same way.",
    description:
      "Fact-checks tell you whether one claim is true. This free website would show how a claim is built instead: whether anything could prove it wrong, how many people would have to be in on it, how many unproven steps it stacks up, and whether evidence against it gets counted as proof of a cover-up. Real conspiracies that were proven, such as Watergate, Tuskegee and MKUltra, would sit beside unproven and untestable ones, so you can compare them. It would never rule a claim true or false, because a true claim can be argued badly and a false one argued well. To look at a claim of your own, you'd copy a ready-made prompt into the AI you already use.",
    status: "idea",
    updated: "2026-12-26",
    platform: "Website and open data (planned)",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "A static website and data files on free hosting. Any AI used is the visitor's own." },
    method: {
      summary: "Planned: AI helps draft each entry from published sources, people check it, and the site itself runs no AI.",
      steps: [
        "The traits come from published research: the seven CONSPIR traits in The Conspiracy Theory Handbook by Stephan Lewandowsky and John Cook.",
        "AI helps draft each entry. Every trait marked needs a quote or a source that shows it, and a person checks it before it's added.",
        "Each trait is shown on its own. There is no total score, because a total would read like a verdict.",
        "Automatic checks make sure every entry has the same fields and its sources.",
        "The site sends nothing anywhere: the prompt is made on your device, and you choose which AI to give it to."
      ]
    },
    next: "",
    goals: [
      "Write the format for an entry, and test it on a few proven conspiracies and a few untestable theories.",
      "Have several people mark the same claims separately, to see whether they agree.",
      "Publish the entries as open data that anyone can download.",
      "Add a page where you paste a claim and copy a prompt for your own AI."
    ],
    support: [
      { label: "Take it on", url: "https://github.com/dcreey/useful-ai-lab/issues/new?title=I%27d%20like%20to%20build%20Claim%20Structure%20Lab", text: "Tell us a little about yourself and where you'd start." },
      { label: "Suggest a claim", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "A proven conspiracy or a theory worth comparing, with a good source." }
    ],
    links: [
      { label: "The Conspiracy Theory Handbook (the seven traits)", url: "https://skepticalscience.com/docs/ConspiracyTheoryHandbook.pdf" },
      { label: "ConspirED (research data labeled with six of the traits)", url: "https://aclanthology.org/2026.tacl-1.96/" }
    ],
    log: [
      { date: "2026-12-26", text: "Idea added." }
    ]
  },
  {
    slug: "who-owns-my-building",
    areas: ["money"],
    name: "Who Owns My Building?",
    tagline: "Find the real owner behind your landlord's company, and how their buildings are kept.",
    question: "Who is my landlord, really?",
    answer: "In New York City, JustFix has shown that public records can answer this. We don't know yet which other cities publish enough to do the same.",
    description:
      "Many rental buildings are owned through companies with names like \"123 Main Street LLC\", so tenants can't tell who their landlord really is or what else they own. This free website would trace a building's owner through public property and business records, group the buildings that share the same owners or addresses, and show complaints and code violations where cities publish them. The idea comes from Who Owns What, which the nonprofit JustFix built for New York City and shares as open source; this would bring it to other cities, one at a time. It would build on the same approach as Who Owns It?, the lab's map of who owns local businesses, and use public records only.",
    status: "idea",
    updated: "2026-12-22",
    platform: "Website (planned)",
    principles: ["free", "open-source", "no-server", "public-data"],
    cost: { tier: "low", note: "Public records turned into data files, stored online and served through a free content network for a few dollars a month. No server to run." },
    needsFunding: "Adding the 50 largest US cities and one year of running costs: about $150. People checking each city's links before it goes live is also needed and isn't included.",
    budget: {
      title: "Estimated cost, first year",
      items: [
        { label: "Monthly update for the 50 largest cities (a cloud computer for a few hours)", month: 1 },
        { label: "Storing the site and its data", month: 1 },
        { label: "Refreshing the content network after each update", month: 1 },
        { label: "Serving visitors (about 50,000 visits a month, free content network)", month: 0 },
        { label: "First full run for the 50 largest cities", once: 5 },
        { label: "AI coding help while building the rest (Claude Pro plan, 3 months)", once: 60 }
      ],
      margin: 25,
      goal: 150,
      goalNote: "for one year (rounded up)",
      note: "Doesn't include anyone's time. Sized from the working versions for Philadelphia, Cleveland and Chicago (408 MB of data for 337,000 buildings), scaled to the 50 largest cities: about 4.5 GB, refreshed monthly. More visitors barely change the cost: the content network is free."
    },
    method: {
      summary: "Planned: code links owners through public records, AI helps write it, and people check every link before it's shown.",
      steps: [
        "Claude helps write the code that reads each city's property records and the state's business records.",
        "It is modeled on JustFix's open-source Who Owns What. Any of its code we reuse keeps its license (GPL-3.0) and credits JustFix.",
        "Buildings are linked to the same owner only through shared names, addresses or officers in those records, and each link shows the record it came from.",
        "People check how owners are linked before a city goes live.",
        "It shows what the records say. It never guesses who owns a company when the records don't say."
      ]
    },
    next: "",
    goals: [
      "Pick a first city with open property, business and code-violation records.",
      "Search by address and see the owner, the company chain behind it, and the other buildings they own.",
      "Show code violations and complaints for each building where the city publishes them.",
      "Add more cities, one at a time."
    ],
    support: [
      { label: "Take it on", url: "https://github.com/dcreey/useful-ai-lab/issues/new?title=I%27d%20like%20to%20build%20Who%20Owns%20My%20Building%3F", text: "Tell us a little about yourself and which city you'd start with." },
      { label: "Suggest a city", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us where renters most need this, and where the records are public." },
      { label: "Pass it on", text: "Share it with tenant unions and housing groups who could say what they'd use." }
    ],
    links: [
      { label: "Who Owns What (New York City, by JustFix)", url: "https://whoownswhat.justfix.org" }
    ],
    log: [
      { date: "2026-12-22", text: "Idea added." }
    ]
  },
  {
    slug: "card-benefits",
    areas: ["money"],
    name: "Card Benefits",
    tagline: "See what your credit cards actually give you, and when each credit resets, from the issuers' own pages.",
    question: "What am I really getting from my credit cards?",
    answer: "You can look it up now, card by card, with a link to the issuer's own page. A person hasn't yet checked most of the details, so follow the link before you rely on one.",
    description:
      "Credit cards come with annual fees, reward rates and statement credits that are easy to lose track of, and most card websites are paid to steer you toward a card. Card Wallet is a free website and open dataset of US credit card terms, read from each issuer's own public pages, with every card linked to its source. Pick the cards you have to see every credit and perk: how much it's worth, when it resets and whether you have to activate it. Or compare every card for how you spend before you get a new one. One button hands your cards and your question to your own AI assistant. There's no login, no tracking and no affiliate links, and your picks stay in your browser. Every card page is checked each day, and a history page shows how each card's fees, rewards, credits and perks have changed since 2018, from Internet Archive copies of its page. Together they build a public archive of card benefits that anyone can use for analysis and comparison. Why not just ask an AI chatbot? It may not be able to read every issuer's page, reading them all for every question costs far more, and what it recommends can be shaped by ads and marketing. One checked, open record is the same for everyone. It is not financial advice.",
    status: "live",
    statusNote: "Most card details and history not yet checked by a person",
    updated: "2026-12-22",
    platform: "Website",
    live: "https://wallet.usefulailab.org",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "The site is static files on Cloudflare's free plan, and a free daily GitHub job checks the card pages. Having Claude read changed pages costs about 5 cents a card and is optional." },
    method: {
      summary: "Claude reads the issuers' public card pages and records the terms; a person checks them, and every card links to its source.",
      steps: [
        "Claude wrote the site and the daily job: it reads each issuer's list of cards, fetches every card's page and keeps only the sentences about benefits.",
        "Claude records the fees, rewards and credits from those sentences. Anything a page doesn't say is marked as missing instead of guessed.",
        "New readings are marked unchecked until a person compares them with the card's page. So far people have checked 67 of 291 cards.",
        "When a card's page changes, the card is flagged so its details are read and checked again. A failed check never overwrites the last good copy.",
        "Claude also read the Internet Archive's copies of each card page, about one a quarter since 2018, and recorded when the fee, rewards, credits or perks changed, with a link to each copy. No person has checked this history yet.",
        "The issuers' own wording is never published, only the facts, a link to each page, and the date its wording last changed.",
        "No AI runs on the site. The \"Ask your AI\" button hands your cards to the assistant you choose."
      ]
    },
    next: "Have a person check the details Claude read for the other 224 cards.",
    goals: [
      "Have a person check every card's details against its page.",
      "Have a person check the benefits history.",
      "Read the details of every card the issuers list, not only those read so far.",
      "Publish the whole archive as open data, so anyone can compare cards and study how benefits change, from researchers and journalists to people choosing a card."
    ],
    support: [
      { label: "Check a card", url: "https://github.com/dcreey/credit-card-archive/issues", text: "If a card's details don't match its page, open an issue. Most cards are still waiting for a person to check them." },
      { label: "Share what you track", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us which card credits or perks you lose track of." },
      { label: "Pass it on", text: "Share it with people who keep spreadsheets of their card credits." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/credit-card-archive" }],
    log: [
      { date: "2026-12-22", text: "History of fees, rewards, credits and perks since 2018 for 270 cards, on its own page." },
      { date: "2026-12-22", text: "Ready: 320 cards listed, details for 291, and annual-fee history back to 2018 for 289." },
      { date: "2026-12-21", text: "Live at wallet.usefulailab.org, with every card page checked daily." },
      { date: "2026-12-21", text: "Early test: all 25 card issuer pages tried could be read without logging in, and the full details came out for 9 of the 14 cards with statement credits." },
      { date: "2026-12-21", text: "Idea added." }
    ]
  },
  {
    slug: "exnay",
    areas: ["privacy"],
    name: "Exnay: Opt Out Kit",
    tagline: "Get your personal data out of data brokers, from your phone.",
    question: "How do I get companies to stop selling my personal information?",
    answer: "You can ask them to, one by one, and a phone can do much of the work. The app knows about 830 of these companies and is waiting for App Store review. We don't know yet how many requests they honor.",
    description:
      "An iPhone app that knows about 830 data brokers, works out the best way to opt out of each, does as much of it as it can on the phone, and walks you through the rest. No account, no tracking, no ads, and nothing that depends on our servers. What you enter stays encrypted on your phone and goes only to the broker you opt out of. Works with California's new one-step deletion request and the Global Privacy Control signal, in English, French, Spanish and German.",
    status: "beta",
    statusNote: "Waiting for App Store review",
    updated: "2026-12-16",
    platform: "iPhone",
    principles: ["free", "open-source", "no-server", "private"],
    cost: { tier: "free", note: "Runs entirely on the phone. Free for anyone to use and copy." },
    method: {
      summary: "Claude wrote the app and the tools that build its list of brokers. No AI runs inside the app.",
      steps: [
        "Claude helped write almost all of it: 384 of 391 changes to the code.",
        "The list of about 830 brokers is built automatically, not by hand: it starts from the official lists some US states keep, then visits each broker's opt-out page and records what it finds and when.",
        "Written instructions for the AI and a set of principles keep every change consistent: never solve a human check, never give legal advice, never send data anywhere but the broker.",
        "Automatic tests check every change before it reaches people."
      ]
    },
    next: "",
    goals: [
      "Release it on the App Store.",
      "Add New Jersey's and Connecticut's broker lists as those states open them in 2026–27.",
      "Help people outside the US: start with national do-not-call and do-not-mail lists in the UK, Canada, Australia, France, Spain, Italy and Mexico.",
      "Make it for Android phones too.",
      "Find new data brokers automatically as they appear, so the list stays complete without anyone checking by hand."
    ],
    support: [
      { label: "Report a broken opt-out", url: "https://github.com/dcreey/opt-out-kit/issues", text: "Brokers change their forms often. Tell us which one stopped working." },
      { label: "Help with the code or data", url: "https://github.com/dcreey/opt-out-kit", text: "The broker list and state rules are open for anyone to improve." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/opt-out-kit" }],
    log: [
      { date: "2026-12-16", text: "Sent to Apple for App Store review." },
      { date: "2026-12-08", text: "A daily to-do list of opt-outs, filling in forms for you, opting out by email, and optional automatic repeats." }
    ]
  },
  {
    slug: "medical-cost-map",
    areas: ["healthcare"],
    name: "Medical Cost Map",
    tagline: "Shop for medical care: where to go, what it should cost, and whether to use your insurance.",
    question: "Where should I go for care, and what will it cost me?",
    answer: "Hospitals and insurers have to publish their prices, so you can compare them before you go. An early version does that for a few states. It shows typical prices, not your final bill.",
    description:
      "A free website for shopping for medical care before you go. Search for a procedure, like \"having a baby\" or \"mammogram\", and compare hospitals near you on a map: what insurers typically pay, the cash price if you pay without insurance, and your own plan's rate when the hospital lists it. Each hospital also shows Medicare's quality scores, including its overall star rating, patient ratings and safety, so you can weigh price against how good the care is. And it shows whether your plan usually beats the cash price, so you can decide whether to use your insurance or pay cash, especially before you've met your deductible. Built only from public data: the prices hospitals and insurers are required to publish, plus Medicare's public data and quality ratings. The goal is that anyone, of any income or background, understands it immediately. An early version is online: it covers only a few states and isn't updated regularly yet.",
    status: "building",
    statusNote: "Early version online: a few states, prices refreshed 4 times a year",
    updated: "2026-12-17",
    platform: "Website",
    live: "https://medical-costs.usefulailab.org",
    principles: ["free", "open-source", "no-server", "public-data"],
    cost: { tier: "low", note: "Hospital price files are turned into simple data files, stored online and served through a low-cost content network. No server to run." },
    needsFunding: "Finishing the build and one year of running costs for all 50 states, with prices refreshed every month: about $400.",
    budget: {
      title: "Estimated cost, first year",
      items: [
        { label: "Monthly price update (a cloud computer for about 2 days)", month: 7 },
        { label: "Storing the site and its data", month: 3 },
        { label: "Refreshing the content network after each update", month: 8 },
        { label: "Serving visitors (about 50,000 visits a month, free content network)", month: 0 },
        { label: "First full run for all 50 states", once: 20 },
        { label: "AI matching everyday words to billing codes (once, then kept)", once: 20 },
        { label: "AI coding help while building the rest (Claude Pro plan, 2 months)", once: 40 }
      ],
      margin: 25,
      goal: 400,
      build: {
        time: "About 100 hours over 2 months, part-time. So far: about 50 hours over 10 days.",
        tokens: "About 2 billion, mostly Claude re-reading the code as it works: about $400 at pay-as-you-go prices, covered by the $20-a-month plan above."
      },
      goalNote: "for one year (rounded up)",
      note: "Doesn't include anyone's time. More visitors barely change the cost: the content network is free, and the refresh depends on how much data changes, not on visits."
    },
    method: {
      summary: "AI does the data work and turns everyday words into medical billing codes. It never makes up a price.",
      steps: [
        "Claude helped write almost all of it: 66 of 67 changes to the code.",
        "The tools Claude wrote read hospitals' published price files, which come in many different formats, and combine them into one.",
        "Planned: an AI model matches everyday searches (\"having a baby\") to the right billing codes, or asks one clarifying question (vaginal birth or planned C-section?).",
        "Rule: numbers come from published data, never from AI."
      ]
    },
    next: "",
    goals: [
      "Cover all 50 states.",
      "Refresh every price once a month, so it stays current.",
      "Show how long patients wait for common procedures, next to the price.",
      "Add more signals of quality, so price sits beside how good the care is.",
      "Search in everyday words, in English and Spanish, and check with real people that it makes sense at a glance."
    ],
    support: [
      { label: "Pass it on", text: "Share it with someone planning a procedure or facing a medical bill." },
      { label: "Report a mistake", url: "https://github.com/dcreey/healthcare-map/issues/new?template=mistake.yml", text: "A wrong price, address or kind of place? Every hospital on the map has a link to report it." },
      { label: "Help with the code or data", url: "https://github.com/dcreey/healthcare-map", text: "The pipeline and the website are open for anyone to check and improve." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/healthcare-map" }],
    log: [
      { date: "2026-12-17", text: "The code is now open for anyone on GitHub." },
      { date: "2026-12-17", text: "Early version for a few states, at medical-costs.usefulailab.org." },
      { date: "2026-10-19", text: "Reads hospital price files for one city (Chicago) and builds the first national data." }
    ]
  },
  {
    slug: "pe-tracker",
    areas: ["healthcare"],
    name: "Who Owns It?",
    tagline: "Is that business independent, a chain, or private-equity owned?",
    question: "Who really owns the businesses in my town?",
    answer: "Public records can often tell you, though not always. An early map covers Illinois and Ohio.",
    description:
      "A free map showing whether local businesses are independently owned, part of a corporate chain, or backed by private equity, filterable by industry. Uses public records only. Adding a new kind of business means adding a new source of records, not rebuilding the map. Starting with Illinois and Ohio.",
    status: "building",
    statusNote: "Early version online: Illinois and Ohio, data refreshed 4 times a year",
    updated: "2026-12-17",
    platform: "Website",
    live: "https://who-owns-it.usefulailab.org",
    principles: ["free", "open-source", "no-server", "public-data"],
    cost: { tier: "low", note: "A simple website and data files stored online for a small fee. Nothing else to run." },
    needsFunding: "Finishing the build and one year of running costs for all 50 states, including AI to sort and double-check ownership: about $2,150. Checking by people is also needed and isn't included.",
    budget: {
      title: "Estimated cost, first year",
      items: [
        { label: "Monthly update, re-checking every practice website (a cloud computer for about 2 days)", month: 8 },
        { label: "Storing the site and its data", month: 1 },
        { label: "Refreshing the content network after each update", month: 1 },
        { label: "Serving visitors (about 50,000 visits a month, free content network)", month: 0 },
        { label: "Low-cost AI sorting new and changed dentist and vet websites", month: 2 },
        { label: "AI double-checking new chain and private-equity flags", month: 35 },
        { label: "AI researching newly found owners", month: 20 },
        { label: "First full run: gather and check every practice website", once: 15 },
        { label: "First AI sorting of about 100,000 dentist and vet websites", once: 20 },
        { label: "First AI double-check of about 55,000 flagged businesses", once: 360 },
        { label: "First AI research of about 3,000 owners and chains", once: 450 },
        { label: "AI coding help while building the rest (Claude Pro plan, 3 months)", once: 60 }
      ],
      margin: 25,
      goal: 2150,
      build: {
        time: "About 70 hours over 3 months, part-time. So far: about 17 hours over 5 days.",
        tokens: "About 1 billion, mostly Claude re-reading the code as it works: about $200 at pay-as-you-go prices, covered by the $20-a-month plan above."
      },
      goalNote: "for one year (rounded up)",
      note: "Doesn't include anyone's time, including people checking the results by hand, which this project needs most. Adding more kinds of business, such as home services, would raise the website and AI lines."
    },
    method: {
      summary: "Claude built the tools that gather public records. Low-cost AI is planned only where no official ownership list exists.",
      steps: [
        "Claude helped write all of it: 52 of 52 changes to the code.",
        "Where ownership is on record, such as nursing homes in Medicare's data, the map uses those records directly, with no AI.",
        "Planned for dentists and vets, which have no official ownership list: read each practice's website and have a low-cost AI model sort it, tested first on a small Illinois sample with free tools."
      ]
    },
    next: "",
    goals: [
      "Check the dentist and vet results by hand, then cover every one in Illinois.",
      "Add more kinds of business: hospice and home health owners, doctors' practices, home services and funeral homes.",
      "Expand from Illinois to more states."
    ],
    support: [
      { label: "Pass it on", text: "Share it with someone choosing a nursing home, dentist or vet." },
      { label: "Report a mistake", url: "https://github.com/dcreey/pe-tracker/issues/new?template=mistake.yml", text: "A wrong owner, or a business that has closed? Every business on the map has a link to report it." },
      { label: "Help with the code or data", url: "https://github.com/dcreey/pe-tracker", text: "The ownership lists and rules are plain text files anyone can check and correct." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/pe-tracker" }],
    log: [
      { date: "2026-12-17", text: "The code is now open for anyone on GitHub, and an early version is online for Illinois and Ohio." },
      { date: "2026-10-08", text: "Illinois first: gathering records, placing businesses on the map and sorting them, starting with nursing homes." }
    ]
  },
  {
    slug: "el-pie",
    areas: ["learning"],
    name: "El Pie",
    tagline: "Learn Spanish the way it's spoken in Mexico and Colombia: dictionary, translator, drills and courses, all on your phone.",
    question: "How do people really say this in Mexico or Colombia?",
    answer: "You can look it up in the app now, with a dictionary, translator and courses that work without the internet. Words change from place to place, so tell us when one sounds wrong.",
    description:
      "A free Spanish app for the Spanish of Mexico and Colombia. A 42,000-word dictionary with phrases, sayings, regional meanings and full conjugations for more than 4,400 verbs. A translator that puts Spanish into Mexican wording and checks your own Spanish as you type, explaining each mistake. Verb drills with fill-in-the-blank sentences across 28 tenses. Courses on the subjunctive (89 steps) and on por vs para, with a checker that picks the right one and says why. Flashcards that start from a placement quiz. Switch between Mexican and Colombian Spanish for the words, meanings and translations. It collects nothing and connects to nothing, and anyone can use, reuse and modify it.",
    status: "live",
    updated: "2026-12-09",
    platform: "iPhone",
    app: "https://apps.apple.com/us/app/el-pie/id6763797810",
    principles: ["free", "open-source", "on-device", "private"],
    cost: { tier: "free", note: "Works with no internet connection. Nothing to pay for." },
    method: {
      summary: "Claude built the app and researched the Spanish behind it. Automatic checks test the content; no AI runs in the app.",
      steps: [
        "Claude helped write most of it: 88 of 97 changes to the code.",
        "Claude researched how Mexican Spanish differs from Spain's, the rules of the subjunctive and of por vs para, and checked irregular verbs against Wiktionary and the Royal Spanish Academy's lists. The research and sources are published with the app.",
        "The por vs para checker was tested on 500 sentences it had never seen: right 93% of the time, and 98% when it says it's sure.",
        "Word lists and practice sentences were made once with AI, then reviewed, and automatic checks test them every time the app changes.",
        "Some grammar judgements are Claude's and haven't yet been checked by a native speaker. The docs say which."
      ]
    },
    next: "",
    goals: [
      "Support the Spanish of every Spanish-speaking country, not just Mexico and Colombia.",
      "Keep the words and regional meanings up to date, refreshed on a regular schedule.",
      "Have native speakers check the grammar rules that only Claude has reviewed so far."
    ],
    support: [
      { label: "Rate it on the App Store", url: "https://apps.apple.com/us/app/el-pie/id6763797810?action=write-review", text: "Ratings help other learners find it." },
      { label: "Check the Spanish", url: "https://github.com/dcreey/el-pie/issues", text: "Native speakers especially: report a wrong word, idiom or grammar rule." }
    ],
    links: [
      { label: "Source on GitHub", url: "https://github.com/dcreey/el-pie" }
    ],
    log: [
      { date: "2026-12-09", text: "Automatic tests for the whole app; the Spanish checker accepts Mexican-only words like checar." },
      { date: "2026-11-19", text: "Por vs para course and checker added." },
      { date: "2026-11-18", text: "Version 1.13 on the App Store." },
      { date: "2026-11-07", text: "Subjunctive course added to a new Learn tab." },
      { date: "2026-11-05", text: "Verb drills: fill-in-the-blank sentences in 28 tenses." },
      { date: "2026-10-31", text: "Translator added, with Mexican wording and a checker for your own Spanish." },
      { date: "2026-10-30", text: "42,000-word dictionary with search in English or Spanish." }
    ]
  },
  {
    slug: "bananabucks",
    areas: ["money"],
    name: "BananaBucks",
    tagline: "A trip budget you share with friends, in any currency.",
    question: "How much are we spending on this trip?",
    answer: "Your group can see it in the app now, in any currency, without waiting for the internet to add an expense.",
    description:
      "Track what you spend on a trip together. Expenses in any currency are converted with free exchange rates saved on the phone, so adding one never waits for the internet. Share a trip with friends through iCloud, spread costs across every day of a trip, and set up repeating expenses. When a week closes, the trip gets a short piece of real history about a place you visited, from Wikipedia. In English and Spanish. It must cost nothing to run: no servers and no paid services. Anyone can use, reuse and modify it.",
    status: "live",
    updated: "2026-12-16",
    platform: "iPhone",
    app: "https://apps.apple.com/us/app/bananabucks/id6821101936",
    credit: "Riva Reed",
    principles: ["free", "open-source", "no-server", "private"],
    cost: { tier: "free", note: "iCloud for syncing and sharing, free exchange rates, Wikipedia and Apple's built-in translation." },
    method: {
      summary: "Built with Claude under a written rule: the app must cost nothing to run, so it never pays for AI.",
      steps: [
        "Claude helped write all of it: 50 of 50 changes to the code.",
        "The instructions the AI reads start with the cost rule: no servers, no paid services (AI included), nothing that charges by use.",
        "Where the app needs language, it uses free tools on the phone: Apple's built-in translation turns Wikipedia stories into Spanish."
      ]
    },
    next: "",
    sponsor: false,
    support: [
      { label: "Rate it on the App Store", url: "https://apps.apple.com/us/app/bananabucks/id6821101936?action=write-review", text: "Ratings help other travellers find it." },
      { label: "Report a problem", url: "https://github.com/dcreey/banana-bucks/issues" }
    ],
    links: [
      { label: "Source on GitHub", url: "https://github.com/dcreey/banana-bucks" }
    ],
    log: [
      { date: "2026-12-16", text: "The code is now open for anyone on GitHub." },
      { date: "2026-11-18", text: "Version 1.3 on the App Store." },
      { date: "2026-11-17", text: "Shared trips through iCloud, multi-currency expenses and weekly place stories." }
    ]
  },
  {
    slug: "ai-court-filings",
    areas: ["legal"],
    name: "AI Detection for Court Filings",
    tagline: "Count how many court filings read like AI wrote them, on your own computer.",
    question: "How many court papers are written by AI?",
    answer: "No court keeps count, so we can only estimate. In Supreme Court petitions from people without lawyers, the tool flagged 0 of 191 from before ChatGPT and 39 of 188 (21%) from 2024–25. A flag is a sign, not proof.",
    description:
      "A free, open-source tool that estimates how much of a U.S. court filing reads like AI-generated text. It runs on your own computer, so filings never leave it. Since ChatGPT, the share of federal civil cases filed by people without a lawyer has risen from about 10–12% to about 17–20%, but no court records whether a filing used AI. The tool is built to count across many filings, not to judge one person: a score is evidence about writing style, not proof. On U.S. Supreme Court petitions from people without lawyers, it flagged 0 of 191 from before ChatGPT and 39 of 188 (21%) from 2024–25.",
    status: "beta",
    updated: "2026-12-15",
    platform: "Mac, Windows or Linux",
    tryIt: "https://github.com/dcreey/ai-detection-law",
    principles: ["free", "open-source", "on-device", "private", "public-data"],
    cost: { tier: "free", note: "Runs on your own computer with free models and free public training data. About 10 seconds a filing on an Apple-silicon Mac." },
    method: {
      summary: "Claude built the tool and the research behind it. An existing AI model does the scoring, and every result is tested on filings it never saw.",
      steps: [
        "Claude wrote the tools that gather free public court records, and the detector itself: 6 of 7 changes to the code.",
        "Off-the-shelf AI-text detectors were tested first. One could not tell flagged filings from ordinary self-represented writing, so the tool combines two kinds of evidence instead: a free AI-writing detector (EditLens) and about 70 grammar measures.",
        "A filing is flagged only when both agree, which keeps false flags on pre-ChatGPT human filings to about 0–1.5% at the default setting.",
        "Accuracy is measured on filings the tool never learned from, and the false-alarm test uses 992 filings written by people before ChatGPT existed.",
        "The instructions warn against using a score to accuse or punish anyone. It is meant for studying groups of filings."
      ]
    },
    next: "",
    goals: [
      "Test it on filings from more courts, starting with human filings written before ChatGPT.",
      "Help courts and researchers count AI-assisted filings year by year, so changes and new rules can be measured.",
      "Get better at spotting filings where only part of the text came from AI."
    ],
    support: [
      { label: "Add human filings from your court", url: "https://github.com/dcreey/ai-detection-law/blob/main/CONTRIBUTING.md", text: "Local, pre-ChatGPT filings are the best way to make it accurate where you are." },
      { label: "Report a wrong result or a problem", url: "https://github.com/dcreey/ai-detection-law/issues" },
      { label: "Pass it on", text: "Share it with court researchers, legal aid groups and court staff." }
    ],
    links: [
      { label: "Source on GitHub", url: "https://github.com/dcreey/ai-detection-law" },
      { label: "Model card", url: "https://github.com/dcreey/ai-detection-law/blob/main/docs/MODEL_CARD.md" },
      { label: "Results", url: "https://github.com/dcreey/ai-detection-law/blob/main/docs/RESULTS.md" }
    ],
    log: [
      { date: "2026-12-15", text: "Cost estimates for AI-assisted lawsuits; federal numbers reconciled with published studies." },
      { date: "2026-12-14", text: "First public release: the detector, accuracy tests and Supreme Court results." },
      { date: "2026-12-10", text: "First research results: ways to spot AI use, federal trends and a scan of judges' decisions." }
    ]
  }
];
