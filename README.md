# Sincerity Cupping Clinic website

The website of the hijama (wet cupping) clinic at 330 Streatham High Road, London: <https://sinceritycupping.co.uk/>. Plain HTML pages, no framework, no cookies, no trackers, nothing loaded from other sites.

Never edit a page's HTML by hand. The words live in `site/`, the facts live in `data/`, and one command writes every page. You need Node 22 or newer. There is nothing to install.

## After every change

Run these five, in this order. All of them must pass.

```bash
npm run render
npm test
npm run build
npm run check:source
npm run check:dist
```

`render` writes 16 pages and the error page, plus `sitemap.xml`, `sunnah-days.ics`, `llms.txt` and `llms-full.txt`. `build` copies the public files to `dist/`. The two checks look at links, pictures, redirects and banned claims.

**A test may hold the old number.** Some tests hold the real prices, minutes, hours, years and the date of the privacy notice, so nobody changes them by accident. If the owner has really changed the fact, write the new number in that test too. Never delete a test, and never loosen a rule in `scripts/claim-rules.mjs`, to get words through. Ask the owner.

## What to change where

| To change | Edit | Good to know |
|---|---|---|
| A price | `data/business.json`: `services` and `priceRange` | Also change the typed prices in `site/lib/feeds.mjs`. No test warns you about that line or about `priceRange`. Women and men pay the same; if not, `render` stops. The price on Fresha is changed on Fresha |
| Minutes, cups, years, booking links | `data/business.json` | Every booking link stands twice: under `services` and at the end of the file |
| An opening hour | `data/business.json`: `openingHours` | Two tests stop if Monday to Friday are not all the same, or Saturday and Sunday are not the same. |
| The day we are closed | `data/business.json`: `closedDates` | It feeds the footer, Find us, the schema and the text files. A test allows 25 December and no other day: that is the owner's rule. After each 25 December, take out the date that has passed and add 25 December of the year after next |
| A review count | `data/reviews.json` | Read all three on Google and Fresha first. Then change the numbers and the one `checked` date together. Exact numbers only. Keep the quote marks round a score: `"5.0"` |
| A picture or a font | `assets/img/`, `assets/fonts/` | It needs a new file name. See "Changing a picture or a font" below |
| Free days of a person | Nowhere on this site | Only Fresha shows them. They change from hour to hour, so the owner took them off the pages (23 December 2026). A test keeps them away |
| Sunnah days | `data/sunnah-days.json` | Each December, not earlier, add the next year and take out the months that have passed. Keep at least 12 months. The page title takes its year from the last date, and the line about Ramadan takes the first Ramadan in the list. A test compares every date with the Umm al-Qura calendar |
| Buses, trains, journey times | `data/journeys.json` | From the Transport for London journey planner. The day and time we asked for is typed in `site/pages/areas.mjs` |
| Words on a page | `site/pages/` | Then set the date of that page |
| The date of a page | `data/page-modified.json` | Today's date. Never a future date |
| "Last checked" on a page | `checkedLine("…")` in `site/pages/` | Only when you really checked it. Not later than the date of the page. The privacy notice has "Last updated" in `privacy.mjs` |
| Header, footer, buttons, schema | `site/lib/` | |
| Look | `assets/css/style.css` | See `DESIGN.md` |

If two review counts are ever the same, the test "every review number on the site equals that file" stops, although the pages are right. Repair the test, not the count.

## Numbers typed by hand

`data/` does not reach these sentences, titles and descriptions. Read them after a change. A file without a folder is in `site/pages/`.

| About | What it says | Where |
|---|---|---|
| Price | £45, £80 and "up to 10 cups", at the top of `llms.txt` | `site/lib/feeds.mjs` |
| Price | what four other London clinics charge, and the day we read it | `prices.mjs` |
| Price | "same price for women and men", "four sessions, two prices" | `prices.mjs`, `full-body.mjs` |
| Minutes | "twice the time", for full body | `full-body.mjs`, `women.mjs`, `men.mjs`, `prices.mjs`, `guides.mjs` |
| Minutes | two minutes' walk from the station | `home.mjs`, `site/lib/feeds.mjs` |
| Hours | "Booked for 6pm? Finish eating by 12 noon." | `site/lib/parts.mjs` |
| Hours | in winter the sun sets "before we close", two places | `sunnah-days.mjs` |
| Hours | "After work, or at the weekend" | `men.mjs` |
| Hours | "Bank holidays and New Year are normal days" | `contact.mjs`, `site/lib/feeds.mjs` |
| Hours | "five days a week", for Mona | `about.mjs` |
| Travel | the places that are one direct bus or train away | `home.mjs` |
| Advice | no food for six hours, no hard exercise for two to three days, dry for 6 to 12 hours, marks for 3 to 10 days | `home.mjs`, `first-visit.mjs`, `full-body.mjs`, `prepare.mjs`, `aftercare.mjs`, `men.mjs`, `guides.mjs`, `site/lib/parts.mjs` |
| Advice | wait "four months" before giving blood | `aftercare.mjs`, `safe.mjs` |

To find them again:

```bash
grep -rnE "£[0-9]|forty|[Tt]wice|[0-9]pm|before we close|minutes.{1,3} walk|[Ss]ix hours|6 hours|two to three days|[0-9] to [0-9]+ (hours|days)|[Ss]ame price|two prices|weekend|normal days|days a week|one direct|four months" site/
```

Names of the practitioners, the address, the phone number and the email are typed in sentences too. Search `site/` for the old one. `PRODUCT.md` repeats the main prices and hours.

## Changing a picture or a font

Browsers keep pictures and fonts for 7 days (see `_headers`). They have no version in their address. So **a changed picture needs a new file name**. Under the old name, people who came before can still see the old picture for days. `style.css`, `site.js` and `film.js` get a new version by themselves when you run `render`. Cloudflare asks for them again after 5 minutes (within a day of that the next visitor still gets the old copy, and everyone after that the new one), browsers after at most 4 hours (a setting at Cloudflare raises it).

**After a push to `main`, wait three minutes before you open the site.** In the first seconds a new page can still be given an old style or script file, and Cloudflare keeps what it gave.

1. Save the new file in `assets/img/` under a new name, for example `cups-wide-2.webp`. A font goes in `assets/fonts/`. Keep the same size in pixels. Make an `.avif` too if the old picture has one. No JPG or PNG (only `share.jpg` is one). Our own drawings only, and no photo of a person.
2. Search for the old name and write the new one in every place you find:
   `grep -rn "cups-wide" site assets/css assets/js scripts tests data`
   Numbered pictures are put together from their number. For `act-11`, search for `act-` and for `"11"`.
3. Add the new name to the allowed names in `tests/core-content.test.mjs`, in the test about the owner's standing decisions. A plain search does not find that line.
4. Delete the old file. Then run the five commands.

`scripts/build-site.mjs` is the list of files that go live. A file that is not on it stays off the site. The `sky-` pictures belong to the film: read Imagery in `DESIGN.md` before you change one.

## Preview and live

- Push to the `redesign` branch: a preview at <https://redesign.sinceritycupping.pages.dev/>. Search engines are told to stay away, but anyone with the link can open it.
- Push to `main`: live. Only after the owner has said yes to that exact change.

Both run the tests first, and stop if one fails.

## Also good to know

- `PRODUCT.md` says what the site is for and holds the owner's rules for the words. `docs/privacy-provider-verification.md` says what the privacy notice is based on, and what to change together.
- The old automatic article writer is retired. `scripts/generate-articles.mjs` and `scripts/write-article.mjs` only refuse to run, and tests keep it that way.
- Old addresses are sent to the right new page in `_redirects`. Keep those lines: people and other websites still use them.
