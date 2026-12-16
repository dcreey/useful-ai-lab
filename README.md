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

The site is hosted on Netlify's free plan. It never bills: if the monthly allowance runs out, the site pauses until the next month. The site is about 11 KB per visit, so that is unlikely.

`netlify.toml` sets security headers and has no build step.

- **Quickest:** sign in at app.netlify.com/drop and drag this folder onto the page.
- **From the command line:** `npx netlify-cli deploy --prod --dir .` (asks you to sign in the first time).
- **Custom domain:** in the Netlify site settings, Domain management → Add a domain, then point the domain's DNS at Netlify.

The site is two static files, so it can move to any other static host in minutes.
