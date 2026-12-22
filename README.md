# Sincerity Cupping Clinic website

The website of the hijama (wet cupping) clinic at 330 Streatham High Road, London: <https://sinceritycupping.co.uk/>. Plain HTML pages, no framework, no cookies, no trackers, nothing loaded from other sites.

## How a page is made

Never edit a page's HTML by hand. The words live in `site/`, the facts live in `data/`, and one command writes every page:

```bash
npm run render
```

It writes 16 pages and the error page, plus `sitemap.xml`, `sunnah-days.ics`, `llms.txt` and `llms-full.txt`. A test fails if a page differs from what `site/` and `data/` produce.

| To change | Edit | Good to know |
|---|---|---|
| Prices, times, people, hours, booking links | `data/business.json` | Every page, the schema and the text files follow it |
| Review numbers | `data/reviews.json` | Change the number and the `checked` date together. Read them on Google and Fresha first |
| "Free from" days | `data/availability.json` | Shown for three days after `checked`, then they hide themselves |
| Sunnah days | `data/sunnah-days.json` | Add the next year each December. A test compares every date with the Umm al-Qura calendar |
| Buses, trains, journey times | `data/journeys.json` | From the Transport for London journey planner |
| Words on a page | `site/pages/` | Also set that page's date in `data/page-modified.json` |
| Header, footer, buttons, schema | `site/lib/` | |
| Look | `assets/css/style.css` | See `DESIGN.md` |

## Checks

```bash
npm test
npm run build
npm run check:source
npm run check:dist
```

`scripts/claim-rules.mjs` holds the claims the clinic may not make (health promises, rounded review counts, ranking claims and more). Never weaken a rule or a test to get words through. Ask the owner.

## Preview and live

- Push to the `redesign` branch: a private preview at <https://redesign.sinceritycupping.pages.dev/>, hidden from search engines.
- Push to `main`: live. Only after the owner has said yes to that exact change.

The old automatic article writer is retired. `scripts/generate-articles.mjs` and `scripts/write-article.mjs` only refuse to run, and tests keep it that way.

Old addresses are sent to the right new page in `_redirects`. Keep those lines: people and other websites still use them.
