# Useful AI Lab

A public tracker of projects that make AI useful for as many people as possible. Live at https://usefulailab.org.

Have an idea? [Suggest it here](https://github.com/dcreey/useful-ai-lab/issues/new?template=idea.yml). Plain words are fine.

It is a static site with no backend, build step, dependencies, cookies or analytics: `index.html` plus `projects.js`.

## Add or update a project

Edit `projects.js`. Every field is described at the top of the file. If you add, remove or rename a project, update its line in `llms.txt` too, and the date in `sitemap.xml`. A minimal entry:

```js
{
  slug: "my-idea",
  name: "My Idea",
  tagline: "One line about what it does for a person.",
  question: "The question it tries to answer, as an everyday person would ask it?",
  answer: "The answer so far: what we know now, and what we don't.",
  description: "A few sentences.",
  status: "idea",            // idea | research | prototype | building | beta | live | paused
  updated: "2026-12-16",
  platform: "Web",
  principles: ["free", "open-source", "no-server"],
  cost: { tier: "free", note: "" },
  method: {                  // required: how AI was used to make it
    summary: "One line on what AI did.",
    steps: ["What AI did", "What people checked", "Where AI was kept out"]
  },
  next: "",
  links: [],                 // public URLs only
  log: [{ date: "2026-12-16", text: "Started." }]
}
```

Everything in `projects.js` is published, so only put in what you want public.

Set `SITE.suggestUrl` (for example a GitHub "new issue" link) and `SITE.sourceUrl` to show the "Suggest an idea" and "Source" links.

## Preview

Open `index.html` in a browser, or:

```bash
python3 -m http.server 8000
```

## Host for free

The site is hosted on Cloudflare Workers' free plan (static files only): no traffic limit, and it never bills. The domain's Cloudflare settings, and what breaks if they change, are in `CLAUDE.md`.

- **Deploys:** every push to `main` on GitHub publishes the site. Pull requests get their own preview address.
- **Build:** `sh build.sh` copies only the site's files into `dist/` (so `.claude/`, `.github/` and the README aren't published). Add any new file the site serves to that list.
- **Headers:** `_headers` sets the security headers.
- **Settings:** Cloudflare dashboard → Workers & Pages → `useful-ai-lab`. Build command `sh build.sh`, deploy command `npx wrangler deploy`; `wrangler.jsonc` publishes `dist/` as static files (no Worker code).
- **Security:** Bot Fight Mode, Browser Integrity Check and AI-crawler blocking are off for the whole domain, so no visitor (VPN, headless browser, AI crawler) is challenged.

The site is two static files, so it can move to any other static host in minutes.
