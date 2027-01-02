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
    answer: "Google's published prices are enough to work it out for the commands gcost knows, right before they run, in 47 Google Cloud regions. The bill itself is no help in time: in our test it took about 27 hours to show the full cost.",
    description:
      "Many cloud commands cost money, and nothing tells you how much before you run one: some charge for every file they touch, some for the data they read, and some by the hour until you delete what they made. For example, one storage backup of about 685,000 small files was billed $34 in a single day, and neither the person nor the AI agent running it saw that coming. gcost is a free command-line tool that sits in front of Google's own gcloud and bq commands. Right before a command runs, it works out the cost from Google's published prices, whether it copies or relocates files, queries data, runs a Cloud Build, or starts a VM, GPU, cluster, SQL, Redis or Spanner database. If that goes over the budget you set, the command waits for your approval. It also lists what is still running and costing money. It is built especially for AI agents, which run these commands without seeing the cost: a small script puts gcost in front of each gcloud and bq command an agent runs. It has 2,867 prices for 47 Google Cloud regions, copied from Google's price list on December 29, 2026, though not every service has a price in every region. It doesn't price machines with built-in GPUs, such as the A100 and H100, and gcost asks before creating anything it has no price for. Google's own budget alerts are no brake, because billing runs hours behind: in our 5-cent test, Google's request counts showed the uploads within 5 minutes, but its billing took 26 hours and 51 minutes to show the full cost.",
    status: "beta",
    updated: "2026-12-30",
    platform: "Command line",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "It uses Google's published prices, and its own price checks are free or cost a tiny fraction of a cent. It sends nothing about you or your files to us." },
    method: {
      summary: "AI researches Google's billing rules and writes the code; real test runs check its counts against Google's own records.",
      steps: [
        "Storage, BigQuery, VM, GPU, SQL, Redis and Spanner prices are read by a script from Google's free Cloud Billing Catalog API, with each rate citing its SKU or pricing page and date.",
        "AI reads Google's documentation and writes down which charges each command causes, with a link to the page each rule came from.",
        "Small test runs check the tool's counts against Google's own count of requests, for each version of gcloud.",
        "People check the rules and approve any test that costs money; no AI service is used while the tool runs."
      ]
    },
    next: "Automate regular Catalog price refreshes and cover storage on Amazon and Microsoft's clouds too.",
    goals: [
      "Keep Google Cloud Catalog prices current automatically, at no cost to run.",
      "Cover additional Google Cloud services and command flags as people report surprise bills.",
      "Cover storage on Amazon and Microsoft's clouds too."
    ],
    support: [
      { label: "Share a surprise bill", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us about a cloud command that cost more than you expected, so the tool catches it." },
      { label: "Pass it on", text: "Share it with developers and people who build AI agents." }
    ],
    tryIt: "https://github.com/dcreey/gcost",
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/gcost" }],
    log: [
      { date: "2026-12-30", text: "Version 0.4.0: gcost now has prices for 47 Google Cloud regions instead of 3, and can price adding T4, P4, P100 and V100 GPUs, Redis and Spanner databases, and moving a storage bucket. This page described these a day before people could download them." },
      { date: "2026-12-26", text: "Billing delay test finished: the full 5-cent cost showed in Google's billing after 26 hours and 51 minutes. Also added Cloud Build pricing." },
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
    answer: "The main rules are public, and an iPhone app can track 19 of them—from address deadlines and card renewals to travel limits and citizenship dates—entirely on your phone, with no account or server. The app is in testing on iPhone in English and Spanish, but an immigration lawyer has not reviewed the rules yet, and we don't know yet how well its reminders work in everyday life.",
    description:
      "Green card holders face strict deadlines and travel rules that most people only learn by accident: reporting a new address within 10 days of moving, renewing a 10-year card on time, filing to remove conditions in the 90-day window before a 2-year card expires, checking Selective Service, and watching how long they spend outside the US. Existing apps mostly count down to citizenship and skip the rest. Green Card Reminders is a free iPhone app, in English and Spanish, that turns your card details into local reminders, explains 19 rules in plain words with links to official forms and sources, counts days abroad the way US immigration does, and shows your earliest date to apply for citizenship on both the 5-year and 3-year paths—including how a planned trip would change it. When you leave the US, it sends a notice with your return-by dates and how many days abroad you have left before citizenship timing is affected. If you turn on optional location checks, the app can notice trips abroad on the phone using built-in public-domain border maps (never sending your location anywhere) and ask if you've moved after 5 days in a new US area. Everything stays on your phone: no account, no server, no tracking, and no network calls. It explains the rules but is not legal advice, and links to free and low-cost legal help.",
    status: "beta",
    statusNote: "On TestFlight; rules not yet reviewed by a lawyer",
    updated: "2026-12-24",
    platform: "iPhone",
    principles: ["free", "open-source", "no-server", "on-device", "private", "public-data"],
    cost: { tier: "free", note: "Reminders, records and optional border checks stay on the phone. Nothing to run." },
    method: {
      summary: "Claude researched the 19 rules from official sources and wrote the app and its tests; an immigration lawyer has not reviewed them yet, and no AI runs in the app.",
      steps: [
        "Claude researched 19 rules from official US government sources (US Citizenship and Immigration Services, federal law, and the State Department) and pinned every rule to its source and last-checked date.",
        "Claude wrote the iPhone app, its Spanish translation, and 108 automatic unit tests checking the date math, travel rules, and on-device border checks.",
        "Optional trip and move detection uses public-domain Natural Earth border data built into the app, so location never leaves the phone and no map or lookup service is called.",
        "Every rule is marked as not yet reviewed by a lawyer; an immigration lawyer will review all 19 rules in English and Spanish before public release.",
        "No AI runs inside the app. It only explains and reminds—it never files forms or gives legal advice."
      ]
    },
    next: "Have an immigration lawyer review all 19 rules in English and Spanish, add end-to-end tests, and prepare for the App Store.",
    goals: [
      "Have an immigration lawyer review all 19 rules in English and Spanish before public release.",
      "Release on the App Store after lawyer review and TestFlight testing.",
      "Add backup and export for trip history (including a format ready for the citizenship application) so people can switch phones without an account.",
      "Add end-to-end tests for the app's screens and notifications.",
      "Add more languages beyond English and Spanish, starting with languages common among new green card holders."
    ],
    support: [
      { label: "Review the rules", url: "https://github.com/dcreey/green-card-helper/issues", text: "Immigration lawyers and legal aid staff: help review the 19 rules in English and Spanish before public release." },
      { label: "Share what was confusing", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "If you have a green card, tell us which rules caught you out or what would make the reminders more useful." },
      { label: "Pass it on", text: "Share it with immigration lawyers, legal aid groups, and green card holders." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/green-card-helper" }],
    log: [
      { date: "2026-12-24", text: "Build 2 prepared for TestFlight: added optional on-device trip detection using public-domain border maps, a 5-day \"Have you moved?\" check, an immediate notice when leaving the US with return-by dates and days abroad left for citizenship, repeating address-change reminders, a 19th rule on what counts as the US, and quarterly source-check reminders (108 unit tests)." },
      { date: "2026-12-23", text: "Renamed to Green Card Reminders for the App Store, added the app icon and privacy manifest, and prepared the first TestFlight build." },
      { date: "2026-12-22", text: "First working iPhone app in English and Spanish: 18 cited rules, local reminders, USCIS day-counting, 5-year and 3-year citizenship dates, and legal-help links." },
      { date: "2026-12-16", text: "Idea added." }
    ]
  },
  {
    slug: "bill-checker",
    areas: ["healthcare", "money"],
    name: "Bill Checker",
    tagline: "Check a medical bill for mistakes and overcharges before you pay it.",
    question: "Is my medical bill right?",
    answer: "A phone can read a bill on its own, explain most lines within code-licensing rules, catch common math, duplicate, bundling, surprise-billing and published-price problems on test bills, and draft a dispute letter in English or Spanish. We don't know yet how well it holds up on real hospital statements from different billing systems, and a medical billing advocate and a lawyer still need to review its checks and letters.",
    description:
      "Medical bills are full of codes most people can't read, and mistakes are common: duplicate charges, math errors, tests billed separately from the panel they belong to, vague fees, or a price higher than what the hospital itself publishes. Other bill apps charge for dispute letters or upload your bill to an outside server or AI service. Bill Checker is a free, open-source iPhone app that reads an itemized hospital bill, a doctor's bill or an insurer's explanation of benefits from your camera, a photo or a PDF right on your phone, using Apple's built-in text reading. Your bill is never uploaded and is cleared when you close the app. It explains each line in plain words as far as code licensing allows (using public-domain government lists and our own wording, never copyrighted AMA, hospital-association or dental descriptions), flags likely problems as questions to ask—including duplicates, math errors, starter bundling checks, vague or convenience charges, retired codes, balance billing, surprise out-of-network bills and bills $400 or more over a good-faith estimate—and drafts an editable itemized-bill request or dispute letter in English or Spanish for you to send yourself. Where Medical Cost Map has the hospital, it compares each charge with the hospital's own published list price and shows typical insurer and cash prices as context. Price lookup stays off the network by default using a small bundled sample; if you turn on Online mode to check live Medical Cost Map files, the host's ordinary server logs can see your IP address, the hospital's 3-digit ZIP prefix and which billing codes were looked up, never your bill, amounts, name or insurance. It is not medical billing or legal advice.",
    status: "beta",
    statusNote: "Version 0.1.0 in testing on TestFlight; waiting for advocate review",
    updated: "2026-12-23",
    platform: "iPhone",
    principles: ["free", "open-source", "no-server", "on-device", "private", "public-data"],
    cost: { tier: "free", note: "Reading the bill happens on the phone, and price comparisons use Medical Cost Map's public static files (a small bundled sample by default, or optional online lookups). No servers, no paid APIs, no AI service, no accounts and no tracking." },
    method: {
      summary: "Claude built the app, checks and letter templates from public rules and datasets; no AI runs inside the app, and an advocate and lawyer still need to review it.",
      steps: [
        "Claude wrote the SwiftUI app, bill parser, checks, letter templates and 47 unit tests, tested on synthetic PDFs, images and phone photos on Mac and iOS simulators.",
        "Text is read on the phone with Apple Vision and PDFKit. Bills stay in memory on the device and are never uploaded or sent to any AI service.",
        "Code explanations respect licensing limits: public-domain CMS HCPCS descriptions (8,770 codes), CMS type-of-service groups (~17,000 codes), our own plain-language labels for 220 common CPT codes and our own department group names—never copyrighted AMA CPT, NUBC revenue-code or ADA dental text, and no AMA-gated NCCI edits or Medicare CPT fee schedules.",
        "Hospital price comparisons read Medical Cost Map's static files (built from prices hospitals must publish). Online lookups are opt-in and explained in Settings before you turn them on.",
        "A medical billing advocate, a lawyer and a native Spanish speaker still need to review the checks, thresholds, legal notes and letters before release, and the parser has not yet been tested on real hospital statements.",
        "The app flags what looks worth asking about and drafts letters you edit and share yourself. It never contacts a hospital or insurer for you."
      ]
    },
    next: "Have a medical billing advocate, a lawyer and a native Spanish speaker review the checks, legal notes and letters, then test the parser on anonymized real hospital and doctor bills.",
    goals: [
      "Have a medical billing advocate and a lawyer review the checks, price thresholds, legal notices and dispute letters, and have a native speaker review the Spanish wording.",
      "Collect anonymized real hospital and doctor bill layouts (Epic, Cerner, Meditech and multi-page statements) and map table columns by position on the page.",
      "Compare explanation-of-benefits allowed amounts with each insurer's typical negotiated rate, and add a Medicare price benchmark for doctors' bills if an open public dataset allows it.",
      "Save bills securely on the phone (easy to delete), pair a bill with its explanation of benefits automatically, and expand our own plain-language labels for common billing codes.",
      "Make online price lookups more private by downloading prices for a whole 3-digit ZIP area at once, and release the app on the App Store."
    ],
    support: [
      { label: "Share a billing mistake or layout", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us what went wrong on a bill you got, or describe a real statement layout (leave out all personal details), so the app catches it." },
      { label: "Review the checks or code", url: "https://github.com/dcreey/bill-checker", text: "The app, checks and letter templates are open on GitHub. Medical billing advocates, healthcare lawyers and native Spanish speakers are especially helpful." },
      { label: "Pass it on", text: "Share it with medical billing advocates and patient groups who could review the checks and letters." }
    ],
    links: [
      { label: "Source on GitHub", url: "https://github.com/dcreey/bill-checker" },
      { label: "Medical Cost Map (published hospital prices)", url: "https://medical-costs.usefulailab.org" }
    ],
    log: [
      { date: "2026-12-23", text: "Version 0.1.0 prepared for TestFlight testing on iPhone, with app icon, privacy manifest, release script and an EOB reading fix for iOS 27." },
      { date: "2026-12-22", text: "First working iPhone app built: on-device camera, photo and PDF reading, plain-language code explanations, billing and EOB checks, Medical Cost Map price comparison, English and Spanish letters, and 47 unit tests passing on Mac and iOS simulators." },
      { date: "2026-12-22", text: "Idea added." }
    ]
  },
  {
    slug: "drug-price-check",
    areas: ["healthcare", "money"],
    name: "Drug Price Check",
    tagline: "See what a prescription should cost, and whether your copay is more than paying cash.",
    question: "Would I pay less for this prescription without my insurance?",
    answer: "Often you can tell for generic drugs by comparing your copay with public prices—for many generics, pharmacies pay only a few dollars, while copays and even what Medicare plans pay can be much higher. You can check one drug or compare a full year of Medicare drug plans now. Commercial insurers' prices aren't public until December 2027, brand-name rebates stay hidden, and a pharmacist hasn't reviewed the site yet.",
    description:
      "People often pay more for a prescription with their insurance than they would paying cash, and never know it. Commercial insurers aren't required to publish their drug prices until December 2027, and brand-name prices are hidden behind confidential rebates. This free website brings together public price lists—Medicaid's weekly survey of what pharmacies pay, Medicare's quarterly drug plan prices and coverage lists, and the National Library of Medicine's drug catalog—covering more than 3,000 drugs. Search any drug to see what pharmacies pay for it, a cost-based cash price, a low-markup mail-order estimate using Cost Plus Drugs' published formula, and what Medicare plans pay, then type in your quoted copay to see whether paying cash could save money. Each drug page also shows a 3-year price trend (flagging sharp jumps that can point to a shortage), monthly costs for 30-, 60- and 90-day fills, cheaper ways to take the same daily amount (such as two half-strength tablets or a capsule instead of a tablet, never splitting tablets), and a Copy for AI button to take the numbers to your own AI chat. People on Medicare can also compare every drug plan offered in their state and county for their own list of drugs, estimating a full year of premiums, deductibles, copays, covered insulin ($35 a month cap), and the yearly out-of-pocket limit. Everything runs in your browser: your copay and drug list are never saved, sent anywhere, or put in the page address. It works best for generic drugs; brand-name prices are marked as before rebates, and the site never tells anyone to stop taking a drug or to switch.",
    status: "beta",
    statusNote: "Not yet reviewed by a pharmacist",
    updated: "2026-12-24",
    platform: "Website",
    live: "https://drug-prices.usefulailab.org",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "Static files on Cloudflare's free plan, refreshed by a free weekly GitHub job from public government data. No server and no AI at run time; what you type stays in your browser." },
    method: {
      summary: "Claude wrote the website and data pipeline from public price lists; no AI runs on the site or in the weekly update, and a pharmacist still needs to review the comparisons.",
      steps: [
        "Claude helped write the code that downloads Medicaid's weekly pharmacy cost survey (NADAC), the National Library of Medicine's drug list (RxNorm), and Medicare's quarterly Part D plan files, matching drugs by name, strength and form.",
        "Every Thursday, a free GitHub job rebuilds the static price files and 3-year price history, runs automated checks on matching, price math and week-to-week changes, and opens a pull request; nothing goes live until a person merges it.",
        "Every price shows its source and date, and brand-name prices are labeled as before confidential rebates.",
        "A pharmacist has not yet reviewed how drugs are matched, how cash and mail-order estimates are calculated, or how Medicare plan costs are modeled.",
        "No AI runs on the site. Your copay and drug list never leave your browser unless you choose to include them when copying for your own AI chat, and the site never tells anyone to stop or switch a drug."
      ]
    },
    next: "Have a pharmacist review drug matching, cash and mail-order assumptions, Medicare plan calculations, and the wording on the site.",
    goals: [
      "Have a pharmacist review the matching, units, price assumptions and wording, and fix anything they find.",
      "Confirm the Medicare plan comparison switches cleanly to 2027 plan files ($2,400 out-of-pocket cap and $700 deductible) when Medicare publishes them in early 2027.",
      "Add commercial insurers' published prescription drug prices when they are required, from December 2027.",
      "Use real prescription counts (such as Medicaid drug utilization data) to pick each drug's default strength, and translate the site into Spanish, French and German."
    ],
    support: [
      { label: "Review as a pharmacist", url: "https://github.com/dcreey/drug-price-check/blob/main/REPORT.md#what-a-pharmacist-must-check", text: "We have a short checklist of drug-matching, unit and pricing assumptions waiting for a pharmacist's review." },
      { label: "Share a price you paid", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us about a drug where your copay was more than the cash price, or a price that looks wrong, so we can test against it." },
      { label: "Report a bug or check the data", url: "https://github.com/dcreey/drug-price-check/issues", text: "The code, price pipeline and assumptions are open for anyone to inspect." }
    ],
    links: [
      { label: "Source on GitHub", url: "https://github.com/dcreey/drug-price-check" },
      { label: "Compare Medicare drug plans", url: "https://drug-prices.usefulailab.org/plans/" }
    ],
    log: [
      { date: "2026-12-24", text: "Added a refresh schedule for reviewing the weekly automated price pull requests and updating yearly Medicare Part D limits." },
      { date: "2026-12-23", text: "Added full-year Medicare Part D plan comparison by state and county (/plans/) with the $35 insulin cap, 3-year price trends with shortage flags, 30/60/90-day supply costs, cheaper-form checks, per-drug pages, and Copy for AI." },
      { date: "2026-12-23", text: "First working version live at drug-prices.usefulailab.org, covering 3,042 drugs from public Medicaid, RxNorm and Medicare data." },
      { date: "2026-12-22", text: "Idea added and data pipeline built." }
    ]
  },
  {
    slug: "benefits-finder",
    areas: ["money"],
    name: "Benefits Finder",
    tagline: "Pick your state to get an AI prompt with all public benefits there, backed by an open database of over 650 US programs.",
    question: "What help can my family get, and how do we ask for it?",
    answer: "You can pick your state at benefits.usefulailab.org, copy a ready-made prompt with all federal and state programs we track there into your own AI assistant to sort through what fits, and browse or download the open database of 662 programs with official links (148 confirmed on agency pages, 514 only partly checked). Benefits counselors haven't reviewed every state yet, and only the agency that runs a program can say for sure whether you qualify.",
    description:
      "Many people who qualify for public benefits never claim them, often because programs are split across dozens of federal, state and local agencies and it is hard to even know what exists where you live. Benefits Finder is a free, static website and open database of 662 federal, state and local benefit programs across all 50 states and DC—covering food assistance (SNAP, WIC, school meals), health coverage (Medicaid, CHIP, Marketplace credits), tax credits (federal and state EITCs and child credits), cash help, energy bills, child care, housing and more. Pick your state to get a structured prompt for the AI chat of your choice (Claude, ChatGPT, Grok or Perplexity) containing every active program we track for your state and its official links, so your AI can ask a few plain-language questions about your household and help you sort through what to apply for first. The website never asks for, stores or sends your personal details, and anyone can browse, search or download the full database as JSON or CSV under CC BY 4.0.",
    status: "beta",
    statusNote: "Live for all 50 states + DC; awaiting counselor review",
    updated: "2026-12-30",
    platform: "Website and open data",
    live: "https://benefits.usefulailab.org",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "Static website and open JSON/CSV data files on Cloudflare's free plan. No server, no paid APIs; any AI used is the visitor's own." },
    method: {
      summary: "Official agency pages and PolicyEngine US citations build an open program database; the site formats your state's programs into a prompt for your own AI.",
      steps: [
        "Of 662 programs, 148 are confirmed on official agency pages and 514 are only partly checked: the program is listed, but some of its details still need checking against the agency's own page. Eight ended programs are marked so nobody is sent to a closed one.",
        "State and local program leads and government citations were originally seeded from PolicyEngine US (AGPL-3.0), and state earned income tax credit availability cites the IRS's official state list.",
        "A weekly GitHub job checks official links and flags broken ones; automated browser smoke and nightly end-to-end tests verify the site, and yearly refresh reminders track manual checks of program facts and federal figures.",
        "No AI runs on the site and no personal information is collected or put in URLs. You copy the prompt or open your chosen AI chat yourself, where its terms apply."
      ]
    },
    next: "Have benefits counselors review state listings and keep official links, income limits and yearly federal figures current.",
    goals: [
      "Have benefits counselors and local mutual aid groups review state program details and add missing city or county programs.",
      "Keep official links, income limits and yearly federal figures current through weekly link checks and yearly reviews.",
      "Check the 514 partly checked programs against the agencies' own pages, and record who checked what and when."
    ],
    support: [
      { label: "Check a state's programs", url: "https://github.com/dcreey/benefits-finder/blob/main/CONTRIBUTING.md", text: "Help review state and local program records or add missing county and city programs." },
      { label: "Pass it on", text: "Share it with benefits counselors, mutual aid groups and community organizations." }
    ],
    links: [
      { label: "Source on GitHub", url: "https://github.com/dcreey/benefits-finder" },
      { label: "PolicyEngine US (open-source model whose citations seeded state leads)", url: "https://policyengine.org" },
      { label: "MyFriendBen (open-source interactive screener)", url: "https://www.myfriendben.org" }
    ],
    log: [
      { date: "2026-12-30", text: "Added sign-up deadlines for 2027 health plans, state by state, the new Medicaid work rules, two questions that sort your state's programs without AI, a note for families with immigrants, and a date on every program. Three programs were added, and 18 states now show their own food assistance limit." },
      { date: "2026-12-30", text: "An audit found mistakes, now fixed: in many states the prompt left out big federal benefits such as SSI, the Earned Income Tax Credit and school meals, and showed federal income limits as the state's own. We had also marked 275 programs confirmed without enough proof, so they are back to partly checked." },
      { date: "2026-12-29", text: "Published live at benefits.usefulailab.org, verified all 372 previously unconfirmed state and DC leads against official agency pages (flagging 7 newly confirmed ended programs), and added client unit tests plus Chrome smoke and nightly end-to-end tests." },
      { date: "2026-12-29", text: "Refocused as a website and open database: removed the iPhone app and browser rules calculator so the site focuses on giving you a state-by-state AI prompt with every benefit program and direct links to the 660-program CC BY 4.0 database." },
      { date: "2026-12-22", text: "Idea added." }
    ]
  },
  {
    slug: "power-plan-check",
    areas: ["money"],
    name: "Power Plan Check",
    tagline: "See what an electricity plan will really cost you, based on how much power you actually use.",
    question: "Which electricity plan would really cost me the least?",
    answer: "It depends on how much power you use each month, so the plan with the lowest advertised price often isn't the cheapest—in Texas, for a home just under 1,000 kWh most months, the plan shown cheapest on Power to Choose costs $389–$596 more a year than the best plan. The site covers all 50 states and DC now, though a human expert hasn't reviewed every state's data yet.",
    description:
      "In states where you can pick who sells you electricity, offers are often built to look cheaper than they are. In Texas, many plans that look cheapest only reach that price if you use almost exactly 1,000 kWh in a month, thanks to a bill credit; just under that, the same plan can cost far more per kWh. In other choice states, people who switch away from their utility's standard rate pay more on average—hundreds of millions of dollars a year in Massachusetts and Illinois alone, by those states' own figures. This free website keeps an open database of electricity plans and rates across all 50 states and DC, and works out what a year of power would really cost for your usage. In Texas it reads every English plan on Power to Choose (881 plans on December 30, 2026) and its official Electricity Facts Label, keeping only readings that reproduce all three averages on the label (93% of them) and pricing them with current delivery charges. In other choice states it shows utilities' default rates alongside supplier offers (Massachusetts, Ohio, DC and Rhode Island) or Illinois's price-to-compare history since 2017 and Attorney General actions. In the 37 states without individual residential supplier choice, it estimates bills from federal state averages and lists optional utility rate plans, community solar, and bill-help discounts, assistance and shutoff protections with dollar income limits. Every view includes \"What can I change?\" and Copy for AI buttons to hand the current numbers to your own AI chat. Your usage and household inputs stay in your browser and never go in the page address or Ask links.",
    status: "beta",
    statusNote: "All 50 states + DC; waiting for expert review",
    updated: "2026-12-30",
    platform: "Website",
    live: "https://power-plans.usefulailab.org",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "Static files on Cloudflare's free plan, with a free weekly GitHub job refreshing plan and rate data from public sources. No server and no AI at run time; your usage stays in your browser." },
    method: {
      summary: "Claude wrote the data collectors, label parser, cost math and website from official public sources; no AI runs on the site, and a consumer-utility expert still needs to review the state data.",
      steps: [
        "Claude wrote the fetchers and parser for Texas's Power to Choose plans and Electricity Facts Labels, PUCT monthly delivery charges, choice-state default rates and offers (MA, OH, DC, RI), Illinois price history and Attorney General actions, and all 50 states' bill-help and protection programs.",
        "Every Texas plan's terms (base fee, tiers, time of use, bill credits, minimum-usage fees and delivery charges) are kept only when the parsed math reproduces the label's own 500, 1,000 and 2,000 kWh averages, with a link to each source document.",
        "A free weekly GitHub job refreshes the data, checks tariffs, and saves the result on a separate branch with a random sample of plans. A person opens the pull request and spot-checks it before anything goes live.",
        "Consumer advocates and utility experts have not yet reviewed all 50 states' rate tables, discount rules and wording.",
        "Your usage and household numbers stay in your browser and never go in the page address or Ask links. Copy for AI includes them unless you untick \"Include my numbers\"."
      ]
    },
    next: "Have consumer advocates and utility experts review the sampled Texas labels, state rates and discount rules, and add automated offer collection for more choice states.",
    goals: [
      "Have consumer advocates and utility experts review the sampled Texas labels, state default rates, discount rules and site wording.",
      "Import 12-month interval data from Smart Meter Texas so time-of-use plans are priced from a home's actual hours of use.",
      "Add automated supplier offers for Pennsylvania, Maryland and more Northeast choice states, and recover the remaining 7% of Texas plans whose labels need a browser.",
      "Add ZIP-code lookup for delivery companies where public boundary tables exist."
    ],
    support: [
      { label: "Review the data or code", url: "https://github.com/dcreey/power-plan-check", text: "Consumer advocates, utility researchers and developers can inspect the 50-state data, parsers and test suite on GitHub." },
      { label: "Share a plan that surprised you", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us about an electricity bill that was higher than the plan promised, or a state discount we should check." },
      { label: "Pass it on", text: "Share it with consumer advocates and utility consumer offices who could check how prices and protections are presented." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/power-plan-check" }],
    log: [
      { date: "2026-12-30", text: "You can now enter your bill in dollars instead of kWh, and there's a section for people facing a shutoff. Every entry shows its date; 235 of the 279 programs and shutoff rules still say \"Not checked yet\"." },
      { date: "2026-12-30", text: "An audit found mistakes, now fixed: about 180 Texas plans that charge a cancellation fee for each month left were shown as having none, prices were a week old, and Texas's ban on shutoffs in extreme weather was missing. The answer now shows the date of its prices." },
      { date: "2026-12-29", text: "Added dollar income limits for discounts, household and children inputs, and upgraded Copy for AI." },
      { date: "2026-12-28", text: "Expanded to all 50 states and DC: added all 37 regulated states, discounts, bill assistance and shutoff protections nationwide, and a 51-state test suite." },
      { date: "2026-12-23", text: "A first working version is live at power-plans.usefulailab.org, built from public data." },
      { date: "2026-12-22", text: "Idea added." }
    ]
  },
  {
    slug: "bank-security-index",
    areas: ["money", "privacy"],
    name: "U.S. Bank Cybersecurity Readiness Index",
    tagline: "See how you can sign in at your bank or credit union, and what to turn on to keep thieves out.",
    question: "How well does my bank actually protect my account from being taken over?",
    answer: "We can't answer that yet for most banks. We know how customers log in at only 170 of 7,853 banks and credit unions, and 35 of those offer passkeys or security keys, the strongest way to log in. For the rest, we don't know. What we can check from outside shows gaps: only 32% of those we could reach fully block fake emails sent in their name.",
    description:
      "Your bank account is only as safe as its weakest way in. A strong login helps much less if a thief can still get in with a text-message code or an easy security question. This free, open-source index covers 7,853 U.S. banks (4,108) and credit unions (3,745). Look yours up to see how you can sign in, whether text-message codes can be turned off, and what to do next. Where we haven't found an answer, it says \"We don't know yet\", which isn't a bad mark. How a bank's website and email are set up is shown separately, because that doesn't tell you how safe your login is. Every fact shows its source and date. There is no overall score: we used to have one, but it mostly measured website and email settings, so it put banks at the top whose logins we knew nothing about.",
    status: "beta",
    statusNote: "Login method known for 170 of 7,853 banks and credit unions so far",
    updated: "2026-12-30",
    platform: "Website and open data",
    live: "https://bank-security.usefulailab.org",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "A static website and data files on Cloudflare's free plan, refreshed each week by free GitHub Actions. The AI that reads bank pages runs on our own computer, so it costs nothing." },
    method: {
      summary: "AI finds login rules on banks' public pages, and code checks that every quote is really there. The list goes by the strongest sign-in method found; banks we know nothing about aren't compared.",
      steps: [
        "Weekly, strictly passive scans inspect public DNS (SPF, DMARC, BIMI, MTA-STS, CAA, DNSSEC), port-443 TLS 1.3 and post-quantum X25519MLKEM768 key exchange, multi-hop HTTPS redirects and security headers, and RFC /.well-known/ files—never probing logins or private portals.",
        "Open, license-clean feeds (FDIC BankFind, NCUA Call Reports, 2FA Directory, Passkeys Directory, Dashlane passkeys resources, disclose.io, HackerOne/Bugcrowd bounty scopes, and the Chromium HSTS Preload list) are cross-checked with attribution and automated disagreement auditing.",
        "An AI model running on our own computer (Qwen2.5-7B) reads banks' public security pages and picks out the login rules. Code then checks each quote word for word against the page. We have no record of a person reviewing these claims yet. The full pages are never published.",
        "Account-holder reports on behind-the-login controls (such as disabling SMS fallback or locking down transfers) sit in a separate evidence tier and require redacted screenshots or step-by-step notes reviewed by a person.",
        "Tested code sorts the list by sign-in method and works out the separate website and email result. Every bank's page and Copy for AI show when each fact was checked, or \"Not checked yet\"."
      ]
    },
    next: "Ask the 50 largest banks to confirm the rules we can't see from outside, such as whether customers can turn off text-message codes, and collect customer reports checked by a person.",
    goals: [
      "Find and quote the login rules of more banks and credit unions, starting with the largest.",
      "Grow reviewer-checked Tier 3 account-holder reports and bank right-of-reply submissions to verify behind-the-login controls.",
      "Add major U.S. retail brokerages (including transfer and ACATS lockdowns), historical trendlines and downloadable quarterly open snapshots.",
      "Have security researchers and consumer advocates review how we sort sign-in methods and the advice on each bank's page."
    ],
    support: [
      { label: "Submit a bank correction (Tier 2)", url: "https://github.com/dcreey/bank-security-index/issues/new?template=bank-correction.yml", text: "Bank and credit union security teams or researchers can submit updates with an exact public URL and verbatim quote." },
      { label: "Verify a behind-the-login control (Tier 3)", url: "https://github.com/dcreey/bank-security-index/issues/new?template=customer-report.yml", text: "Account holders can submit redacted notes on disabling SMS fallback, recovery questions, or outbound transfer lockdowns." },
      { label: "Pass it on", text: "Share it with security researchers and consumer advocates who could review the rubric." }
    ],
    links: [
      { label: "Source on GitHub", url: "https://github.com/dcreey/bank-security-index" },
      { label: "FDIC BankFind Suite (official bank registry)", url: "https://banks.data.fdic.gov" },
      { label: "NCUA Quarterly Call Report Data (official credit union registry)", url: "https://ncua.gov/analysis/credit-union-corporate-call-report-data/quarterly-data" },
      { label: "2FA Directory (CC-BY-4.0 open MFA dataset)", url: "https://2fa.directory" },
      { label: "Passkeys Directory (CC-BY-4.0 open passkey dataset)", url: "https://passkeys.2fa.directory" },
      { label: "disclose.io (CC0 vulnerability disclosure database)", url: "https://disclose.io" },
      { label: "Chromium HSTS Preload List (BSD-3-Clause)", url: "https://hstspreload.org" }
    ],
    log: [
      { date: "2026-12-30", text: "Removed the overall score, which mostly measured website and email settings. The site now leads with how you can sign in, or says \"We don't know yet\", and tells you what to do. Claims that went further than their sources were removed, so the number of banks with a known login method went from 175 to 170." },
      { date: "2026-12-30", text: "An audit found mistakes, now fixed: two banks were shown under other companies' names, one was scored on another bank's website, and we said Bank of America customers can't turn off text-message codes without good evidence. Banks we can't reach now have no score, and unknown login rules say so." },
      { date: "2026-12-30", text: "Read more public pages, guides and App Store listings, which brought the banks and credit unions with a published security rule to 176, including 47 of the 50 largest banks." },
      { date: "2026-12-29", text: "Read public pages from banks and credit unions nationwide, which raised the number with quoted login rules from 20 to 160. Of those, 38 mention passkeys or security keys, and 2 say you can turn off text-message codes." },
      { date: "2026-12-29", text: "The first working version is live at bank-security.usefulailab.org." },
      { date: "2026-12-28", text: "Idea added." }
    ]
  },
  {
    slug: "claim-structure-lab",
    areas: ["ai", "learning"],
    name: "Claim Structure Lab",
    tagline: "See what evidence exposed real cover-ups, and whether a claim has anything like it.",
    question: "What evidence exposed real cover-ups, and does this claim have any?",
    answer: "In the five proven cases we wrote up, including Watergate and Tuskegee, it came out through things like records, investigations and court cases. The sources we read for five well-known theories, such as the faked Moon landings, had nothing like that, and evidence refutes them. An AI wrote all ten entries, and no person has checked them yet.",
    description:
      "Real cover-ups happen, and people found out about them through evidence. This free website puts five proven ones (Watergate, Tuskegee, MKUltra, COINTELPRO and the tobacco industry) beside five well-known theories that evidence refutes, and starts each with what exposed it or what refutes it. It also shows how each claim is argued: whether anything could prove it wrong, how many people would have to be in on it, and how many unproven steps it needs. Those patterns can't tell you which cover-ups are real; the handbook they come from says so, and so does every claim page. To look at a claim of your own, you paste it into the page and copy a ready-made prompt into the AI you already use.",
    status: "prototype",
    statusNote: "10 AI-drafted claims; human review and inter-rater test pending",
    updated: "2026-12-30",
    platform: "Website and open data",
    live: "https://claims.usefulailab.org",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "Static website and open JSON/CSV data files on Cloudflare's free plan. Any AI used is the visitor's own." },
    method: {
      summary: "AI drafts each entry from published sources using the seven CONSPIR traits; every entry is clearly labeled until people check it and test rater agreement, and the site itself runs no AI.",
      steps: [
        "The traits come from published research: the seven CONSPIR traits in The Conspiracy Theory Handbook by Stephan Lewandowsky and John Cook.",
        "AI helps draft each entry from primary and historical sources. Every marked trait requires grounded evidence and citations, and entries stay labeled AI-drafted until people check them.",
        "Each trait is shown on its own, and automatic checks reject any total score. \"Refuted by evidence\" comes from a cited source, never from the traits.",
        "A zero-dependency agreement tool computes pairwise agreement, Cohen's kappa and Fleiss' kappa so multiple people can mark claims blind and measure whether they agree.",
        "The site sends nothing anywhere: the prompt is made on your device, pasted claims never enter URLs or Ask links, and you choose which AI to give it to."
      ]
    },
    next: "Have people check the 10 AI-drafted entries against their sources and run a blind multi-rater agreement test.",
    goals: [
      "Have people check the 10 AI-drafted entries against their primary sources and mark them human-checked.",
      "Have several people mark the same claims separately using the rubric and agreement tool, to see whether they agree.",
      "Add more documented cover-ups, and harder cases: true claims argued badly, and claims nobody has settled yet."
    ],
    support: [
      { label: "Join the inter-rater test", url: "https://github.com/dcreey/claim-structure-lab/blob/main/docs/INTER-RATER.md", text: "Mark the 10 claims blind using the rubric so we can measure whether different people agree." },
      { label: "Suggest a claim", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "A proven conspiracy or a theory worth comparing, with a good source." }
    ],
    links: [
      { label: "Source on GitHub", url: "https://github.com/dcreey/claim-structure-lab" },
      { label: "The Conspiracy Theory Handbook (the seven traits)", url: "https://skepticalscience.com/docs/ConspiracyTheoryHandbook.pdf" },
      { label: "ConspirED (research data labeled with six of the traits)", url: "https://aclanthology.org/2026.tacl-1.96/" }
    ],
    log: [
      { date: "2026-12-30", text: "An audit found that sources were credited with things they don't say, some quotes were altered, and the argument patterns can't tell real cover-ups from theories. We rewrote all ten entries from sources an AI opened, marked patterns \"unclear\" where no source supports them, and changed the question the site asks." },
      { date: "2026-12-29", text: "Published prototype at claims.usefulailab.org and open-sourced the repository: CONSPIR schema and validator, 10 AI-drafted comparison claims (5 proven conspiracies, 5 unproven/untestable theories), side-by-side compare page, local AI prompt analyzer, inter-rater rubric and kappa CLI, and browser smoke tests." },
      { date: "2026-12-26", text: "Idea added." }
    ]
  },
  {
    slug: "who-owns-my-building",
    areas: ["money"],
    name: "Who Owns My Building?",
    tagline: "Find the real owner behind your landlord's company, and how their buildings are kept.",
    question: "Who is my landlord, really?",
    answer: "In New York City, JustFix has shown that public records can answer this, and an early local prototype already links 337,000 organization-owned buildings across Philadelphia, Cleveland and Chicago. We still need to finish privacy checks and human link review before publishing the code or site, and we found 37 of the 50 largest US cities publish free owner records.",
    description:
      "Many rental buildings are owned through companies with names like \"123 Main Street LLC\", so tenants can't tell who their landlord really is or what else they own. This free website traces a building's organizational owner through public property and business records, groups buildings that share the same company names or mailing addresses, and shows code violations and complaints where cities publish them. The approach is inspired by Who Owns What, which the nonprofit JustFix built for New York City, written from scratch using public records only. An early local prototype already runs for Philadelphia, Cleveland and Chicago (337,000 buildings, organizations only, keeping individual homeowners out) and was used to size the 50-city budget below; the code is held back from GitHub until a final privacy audit and fresh-history export are complete.",
    status: "idea",
    statusNote: "Local prototype for 3 cities; privacy review before publishing code",
    updated: "2026-12-24",
    platform: "Website (in privacy review)",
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
      note: "Doesn't include anyone's time. Sized from the working local prototype for Philadelphia, Cleveland and Chicago (408 MB of data for 337,000 buildings), scaled to the 50 largest cities: about 4.5 GB, refreshed monthly. More visitors barely change the cost: the content network is free."
    },
    method: {
      summary: "Claude wrote the local prototype that reads public city records and links company-owned buildings; a privacy gate keeps individual homeowners out, and people check links before anything goes live.",
      steps: [
        "Claude wrote the Python pipeline and static site from scratch, inspired by the approach JustFix documents for Who Owns What (none of JustFix's code was copied).",
        "Buildings are linked only for organizational owners (companies, nonprofits, banks, housing authorities) through shared company names and mailing addresses in public records, with every link pointing back to its source record.",
        "An automated privacy gate and manual owner-list sampling filter out individual homeowners and private names before publishing.",
        "People hand-check a sample of links and large landlord groups before a city goes live.",
        "It shows what the public records say. It never guesses who owns a company when the records don't say."
      ]
    },
    next: "Finish the privacy audit on the Philadelphia, Cleveland and Chicago prototype, publish the repository with a clean history, and hand-check a sample of owner links.",
    goals: [
      "Complete the privacy review and publish the open-source repository and static site for Philadelphia, Cleveland and Chicago.",
      "Hand-check at least 100 linked groups per city and verify each city's open-data terms before hosting it.",
      "Expand across the 37 of the 50 largest US cities that publish free property-owner records.",
      "Keep code violations, complaints and source citations updated monthly."
    ],
    support: [
      { label: "Suggest a city", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us where renters most need this, and where the records are public." },
      { label: "Pass it on", text: "Share it with tenant unions and housing groups who could review links and say what they'd use." }
    ],
    links: [
      { label: "Who Owns What (New York City, by JustFix)", url: "https://whoownswhat.justfix.org" }
    ],
    log: [
      { date: "2026-12-24", text: "Local prototype narrowed to organization-owned buildings only across Philadelphia, Cleveland and Chicago (337,000 buildings, 408 MB), with an automated privacy gate and publishing checklist before the repo goes public." },
      { date: "2026-12-22", text: "Idea added." }
    ]
  },
  {
    slug: "card-benefits",
    areas: ["money"],
    name: "Card Benefits",
    tagline: "See what your credit cards actually give you, and when each credit resets, from the issuers' own pages.",
    question: "What am I really getting from my credit cards?",
    answer: "You can look it up now, card by card, with a link to the issuer's own page. An AI read the details and we have no record of a person checking them, so follow the link before you rely on one.",
    description:
      "Credit cards come with annual fees, reward rates and statement credits that are easy to lose track of, and most card websites are paid to steer you toward a card. Card Benefits is a free website and open dataset of US credit card terms, read from each issuer's own public pages, with every card linked to its source. Pick the cards you have to see every credit and perk: how much it's worth, when it resets and whether you have to activate it. Or compare every card for how you spend before you get a new one. One button copies your cards and your question, ready to paste into your own AI assistant. There's no login, no tracking and no affiliate links, and your picks stay in your browser. Every card shows the date its details were read, its page is loaded again each week to look for changes, and a history page shows how each card's fees, rewards, credits and perks have changed since 2018, from Internet Archive copies of its page. Together they build a public archive of card benefits that anyone can use for analysis and comparison. Why not just ask an AI chatbot? It may not be able to read every issuer's page, reading them all for every question costs far more, and what it recommends can be shaped by ads and marketing. One open record is the same for everyone. It is not financial advice.",
    status: "live",
    statusNote: "Card details and history were read by an AI, with no record of a person checking them",
    updated: "2026-12-30",
    platform: "Website",
    live: "https://wallet.usefulailab.org",
    principles: ["free", "open-source", "no-server", "private", "public-data"],
    cost: { tier: "free", note: "The site is static files on Cloudflare's free plan, and a free weekly GitHub job loads the card pages. Having Claude read changed pages costs about 5 cents a card and is optional." },
    method: {
      summary: "Claude reads the issuers' public card pages and records the terms, each with its date and a link to its source.",
      steps: [
        "Claude wrote the site and the weekly job: it reads each issuer's list of cards, fetches every card's page and keeps only the sentences about benefits.",
        "Claude records the fees, rewards and credits from those sentences. Anything a page doesn't say is marked as missing instead of guessed.",
        "Every card shows the day Claude read its details, or \"Not checked yet\". This page used to say people had checked 67 of 295 cards; we have no record of that, so we removed it.",
        "When a card's page changes, the card is flagged so its details are read and checked again. A failed check never overwrites the last good copy.",
        "Claude also read the Internet Archive's copies of each card page, about one a quarter since 2018, and recorded when the fee, rewards, credits or perks changed, with a link to each copy. No person has checked this history yet.",
        "The issuers' own wording is never published, only the facts, a link to each page, and the date its wording last changed.",
        "No AI runs on the site. The \"Ask your AI\" button hands your cards to the assistant you choose."
      ]
    },
    next: "Have a person check what Claude read for each card, starting with the most common ones.",
    goals: [
      "Have a person check every card's details against its page.",
      "Have a person check the benefits history.",
      "Read the details of every card the issuers list, not only those read so far.",
      "Publish the whole archive as open data, so anyone can compare cards and study how benefits change, from researchers and journalists to people choosing a card."
    ],
    support: [
      { label: "Check a card", url: "https://github.com/dcreey/credit-card-archive/issues", text: "If a card's details don't match its page, open an issue." },
      { label: "Share what you track", url: "https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml", text: "Tell us which card credits or perks you lose track of." },
      { label: "Pass it on", text: "Share it with people who keep spreadsheets of their card credits." }
    ],
    links: [{ label: "Source on GitHub", url: "https://github.com/dcreey/credit-card-archive" }],
    log: [
      { date: "2026-12-30", text: "Every card now shows its own date, unknown fees no longer show as $0, and the cards you pick are no longer put in a link when you ask an AI. The site got its first unit tests." },
      { date: "2026-12-24", text: "Added a refresh schedule, phone-width checks and sitemap checks; 295 cards now have extracted details." },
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
    updated: "2026-12-26",
    platform: "iPhone",
    principles: ["free", "open-source", "no-server", "on-device", "private"],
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
    next: "Finish App Store review and release version 1.0.",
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
    links: [
      { label: "Source on GitHub", url: "https://github.com/dcreey/opt-out-kit" },
      { label: "Big Ass Data Broker Opt-Out List by Yael Grauer (manual guide, CC BY-NC-SA 4.0)", url: "https://github.com/yaelwrites/Big-Ass-Data-Broker-Opt-Out-List", external: true }
    ],
    log: [
      { date: "2026-12-26", text: "Updated the App Store listing and screenshots for App Review feedback, linking to Useful AI Lab." },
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
    answer: "Hospitals have to publish their prices, so you can compare them before you go. Live now across all 50 states and D.C. (3,529 of 4,514 hospitals, checked 2026-12-30; 985 are still missing or blocked). It shows typical prices, not your final bill.",
    description:
      "A free website for shopping for medical care before you go. Search for a procedure, like \"having a baby\" or \"mammogram\", and compare hospitals near you on a map: what insurers typically pay, the cash price if you pay without insurance, and your own plan's rate when the hospital lists it. Each hospital also shows Medicare's quality scores, including its overall star rating, patient ratings and safety, so you can weigh price against how good the care is. And it shows whether your plan usually beats the cash price, so you can decide whether to use your insurance or pay cash, especially before you've met your deductible. Built only from public data: the prices hospitals are required to publish, plus Medicare's public data and quality ratings, with automated quality checks and public per-hospital data-quality notes. Live across all 50 states and D.C. (3,529 of 4,514 CMS hospitals); 985 hospitals are still missing or blocked behind bot walls, and prices refresh quarterly until funded for serving at scale and monthly updates.",
    status: "live",
    statusNote: "All 50 states and D.C. live (3,529 of 4,514 hospitals); refreshed quarterly until funded",
    updated: "2026-12-30",
    platform: "Website",
    live: "https://medical-costs.usefulailab.org",
    principles: ["free", "open-source", "no-server", "public-data"],
    cost: { tier: "low", note: "Hospital price files are turned into static price packs, stored online and served through a content network. No server to run." },
    needsFunding: "Serving all 50 states at scale with monthly price refreshes, and filling in the remaining 985 missing or blocked hospitals: about $400 for one year.",
    budget: {
      title: "Estimated cost, one year at scale",
      items: [
        { label: "Monthly price update across all 50 states (a cloud computer for about 2 days)", month: 7 },
        { label: "Storing the site, price packs, and working data", month: 3 },
        { label: "Refreshing the content network after each monthly update", month: 8 },
        { label: "Serving high traffic at scale (CDN and Cloud Run headroom beyond free tiers)", month: 5 },
        { label: "Filling in the remaining 985 missing or blocked hospitals (AI coding help, 2 months Claude Pro)", once: 40 }
      ],
      margin: 25,
      goal: 400,
      build: {
        time: "All 50 states are live; roughly 40–60 hours remaining to track down missing hospitals and add wait-time signals.",
        tokens: "Covered by the $20-a-month Claude Pro plan above."
      },
      goalNote: "for one year (rounded up)",
      note: "Doesn't include anyone's time. Modest traffic is free on Cloudflare; the $5/month headroom covers spikes if the site is widely shared."
    },
    method: {
      summary: "AI writes the parsers and quality checks for messy hospital files. It never makes up a price.",
      steps: [
        "AI helped write the pipeline, parsers, and static site; every price comes directly from hospitals' published files or CMS Medicare data.",
        "Automated QA checks every build against hand-checked golden cases, raw-vs-parsed samples, CMS's open-source schema validator, and state peer medians — filtering 27.3M corrupted rows (multipliers, placeholders, and mangled codes) before publishing.",
        "Remaining hospital-file issues and missing hospitals are published openly on the site and in docs/qa-summary.md.",
        "Rule: numbers come from published data, never from AI."
      ]
    },
    next: "Fill in the remaining 985 missing or blocked hospitals, move to monthly cloud refreshes, and add wait-time signals.",
    goals: [
      "Fill in the remaining 985 missing or blocked hospitals to reach near-complete U.S. coverage.",
      "Serve high traffic reliably at scale and refresh every price once a month.",
      "Show how long patients wait for common procedures, next to the price.",
      "Add more signals of quality, so price sits beside how good the care is.",
      "Keep improving plain-language search in English and Spanish with real-user testing."
    ],
    support: [
      { label: "Pass it on", text: "Share it with someone planning a procedure or facing a medical bill." },
      { label: "Report a mistake", url: "https://github.com/dcreey/healthcare-map/issues/new?template=mistake.yml", text: "A wrong price, missing hospital, or broken file link? Every hospital on the map has a link to report it." },
      { label: "Help with the code or data", url: "https://github.com/dcreey/healthcare-map", text: "The pipeline, QA scorecard, and website are open for anyone to check and improve." }
    ],
    links: [
      { label: "Source on GitHub", url: "https://github.com/dcreey/healthcare-map" },
      { label: "Data quality & coverage", url: "https://github.com/dcreey/healthcare-map/blob/main/docs/qa-summary.md" }
    ],
    log: [
      { date: "2026-12-30", text: "Live across all 50 states and D.C. (3,529 of 4,514 hospitals), with automated QA filtering 27.3M corrupted rows, CMS schema validation in the pipeline, and public data-quality notes on the site." },
      { date: "2026-12-24", text: "Set a quarterly price-refresh schedule while in beta and stopped keeping raw hospital files in cloud storage." },
      { date: "2026-12-17", text: "The code is now open for anyone on GitHub." },
      { date: "2026-12-17", text: "Early version for a few states, at medical-costs.usefulailab.org." },
      { date: "2026-10-19", text: "Reads hospital price files for one city (Chicago) and builds the first national data." }
    ]
  },
  {
    slug: "pe-tracker",
    areas: ["healthcare", "money"],
    name: "Who Owns It?",
    tagline: "Is that business independent, a chain, or private-equity owned?",
    question: "Who really owns the businesses in my town?",
    answer: "Public records can often tell you, though not always. An early map covers Illinois and Ohio.",
    description:
      "A free map showing whether local businesses are independently owned, part of a corporate chain, or backed by private equity, filterable by industry. Uses public records only. Adding a new kind of business means adding a new source of records, not rebuilding the map. Starting with Illinois and Ohio.",
    status: "building",
    statusNote: "Early version online: Illinois and Ohio, data refreshed 4 times a year",
    updated: "2026-12-24",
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
    next: "Hand-check the Illinois dentist and vet results and expand beyond Illinois and Ohio.",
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
      { date: "2026-12-24", text: "Set a quarterly data-refresh schedule while in beta and added phone-width checks." },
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
    updated: "2026-12-26",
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
    next: "Have native speakers check the remaining AI-drafted grammar rules and expand beyond Mexico and Colombia.",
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
      { date: "2026-12-26", text: "Version 1.14 is on the App Store, with copy-button fixes for iOS 27." },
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
    next: "Add automated unit and UI tests for budget math and iCloud sync.",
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
    updated: "2026-12-29",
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
    next: "Test on pre-ChatGPT human filings from more courts to calibrate local false-flag rates.",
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
      { date: "2026-12-29", text: "Added multi-court pre-ChatGPT calibration and 8-word shingle deduplication tooling (95% Clopper-Pearson intervals), non-default partial-AI spike diagnostics, unit tests for score.py and grammar helpers, and an on-demand end-to-end test workflow." },
      { date: "2026-12-15", text: "Cost estimates for AI-assisted lawsuits; federal numbers reconciled with published studies." },
      { date: "2026-12-14", text: "First public release: the detector, accuracy tests and Supreme Court results." },
      { date: "2026-12-10", text: "First research results: ways to spot AI use, federal trends and a scan of judges' decisions." }
    ]
  },
  {
    slug: "retirement-planner",
    areas: ["money"],
    name: "Retirement Planner",
    tagline: "A US and Canada retirement simulator that runs in your browser—covering 401(k), IRA, Roth, RRSP, TFSA, Social Security, CPP/OAS and Monte Carlo runs.",
    question: "Will my retirement savings last across taxes, government pensions and bad market years?",
    answer: "You can model US and Canadian retirement accounts, taxes, government pensions and 1,000-scenario Monte Carlo runs directly in your browser with no account or server. Estimates only, not financial advice—verify any result yourself before relying on it.",
    description:
      "Most retirement calculators either hide behind an advisory sales funnel or gloss over account types, taxes and sequence-of-returns risk. Retirement Planner is a free, MIT-licensed web app that runs directly in your browser (and works offline after you open it once) with no account, server or tracking. It models US accounts (401(k), IRA, Roth, RMDs and Social Security) and Canadian accounts (RRSP, TFSA, CPP and OAS), simulates tax-aware withdrawals, compares up to three plans side by side, and runs 1,000-scenario Monte Carlo simulations. Everything stays in your browser's local storage. Estimates only, not financial advice.",
    status: "live",
    statusNote: "Estimates only, not financial advice",
    updated: "2026-12-31",
    platform: "Web",
    live: "https://mjcrepeau.github.io/retirement-planner/",
    credit: "Matthew Crepeau and contributors",
    principles: ["free", "open-source", "no-server", "on-device", "private"],
    cost: { tier: "free", note: "Static web app on GitHub Pages. All calculations and saved plans stay in your browser." },
    method: {
      summary: "Built with Claude Code and checked with an automated calculation test suite; runs in your browser (and offline after first load) with no account, server or AI calls.",
      steps: [
        "Built with Claude Code alongside community contributions, including Canadian account and pension support.",
        "An automated calculation test suite checks tax, withdrawal and simulation math; users are reminded to check results themselves before relying on them.",
        "No AI runs in the app—everything executes locally in your browser."
      ]
    },
    sponsor: false,
    support: [
      { label: "Report a bug or suggest a feature", url: "https://github.com/mjcrepeau/retirement-planner/issues" }
    ],
    links: [
      { label: "Source on GitHub", url: "https://github.com/mjcrepeau/retirement-planner" }
    ],
    log: [
      { date: "2027-01-01", text: "Featured on Useful AI Lab with Matthew Crepeau's permission." },
      { date: "2026-12-31", text: "Active US and Canada tax-aware retirement simulator with 1,000-scenario Monte Carlo runs on GitHub Pages." }
    ]
  }
];
