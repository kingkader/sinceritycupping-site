// The frame around every page: head, header, footer and the phone bar.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {biz, root, hoursLines, closedDay, ORIGIN, esc, wa, icon} from "./kit.mjs";
import {graph} from "./schema.mjs";

export const INLINE = 'document.documentElement.classList.add("js")';
/** Home page only. The film makes this page much longer. Whoever reloads it, or comes back from Fresha, gets that length before anything is on the screen, so the browser can put them back in their place. film.js takes "long" away again, and so does the end of loading should film.js never arrive. */
export const AGAIN = 'try{if(history.state.film==="play")document.documentElement.classList.add("long")}catch(e){}addEventListener("load",function(){document.documentElement.classList.remove("long")})';
const key = (file) => crypto.createHash("sha256").update(fs.readFileSync(path.join(root, file))).digest("hex").slice(0, 12);
export const asset = (file) => `/${file}?v=${key(file)}`;

export const MENU = [["/womens-hijama/", "Women"], ["/mens-hijama/", "Men"], ["/services/", "Prices"], ["/first-visit/", "First visit"], ["/sunnah-days/", "Sunnah days"], ["/contact/", "Find us"]];
const MORE = [["/full-body-cupping/", "Full body cupping"], ["/aftercare/", "Aftercare"], ["/is-hijama-safe/", "Is hijama safe?"], ["/what-is-hijama/", "What is hijama?"], ["/about/", "Our team"], ["/areas/", "Getting here"], ["/blog/", "All guides"], ["/privacy/", "Privacy"]];
const item = (route) => ([href, text]) => `<li><a href="${href}"${href === route ? ' aria-current="page"' : ""}>${text}</a></li>`;

const head = (page) => `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="robots" content="${page.noindex ? "noindex, follow" : "index, follow, max-image-preview:large"}">
${page.noindex ? "" : `<link rel="canonical" href="${ORIGIN}${page.route}">\n`}<meta name="theme-color" content="${page.theme || "#060817"}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(biz.name)}">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${ORIGIN}${page.route}">
<meta property="og:image" content="${ORIGIN}/assets/img/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A clear cup in front of a full moon at night">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/newsreader-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/atkinson-next.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset("assets/css/style.css")}">
<script>${INLINE}</script>
${page.film ? `<script>${AGAIN}</script>\n` : ""}<script src="${asset("assets/js/site.js")}" defer></script>
${page.film ? `<script src="${asset("assets/js/film.js")}" defer></script>\n` : ""}${page.noindex ? "" : `<script type="application/ld+json">${JSON.stringify(graph(page)).replace(/</g, "\\u003c")}</script>\n`}</head>`;

const header = (page) => `<a class="skip" href="#main">Skip to the page</a>
<header class="top" data-sky="${page.sky || "night"}" data-tint="${page.theme || "#060817"}">
<a class="brand" href="/"><span class="disc"><img src="/assets/img/mark.svg" alt="" width="34" height="34"></span><span>Sincerity Cupping</span></a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu"><span class="lines" aria-hidden="true"></span><span class="word">Menu</span></button>
<nav class="menu" id="menu" aria-label="Main"><ul>${MENU.map(item(page.route)).join("")}</ul></nav>
<a class="btn small" href="${page.book || "/#book"}">Book</a>
</header>`;

/** The owner, 22 December 2026: the clinic is a trading name of the centre. UK law asks a company's website for its number, where it is registered and its registered office (read at Companies House the same day). */
const {legalName, number, registeredIn, registeredOffice} = biz.company;
export const companyLine = `${biz.name} is a trading name of ${biz.centre.name}, run by ${legalName}, registered in ${registeredIn}, company number ${number}. Registered office: ${registeredOffice}.`;

const footer = (page) => `<footer class="foot" data-sky="day" data-tint="#e3e9ff">
<div class="wrap foot-in">
<div><p class="foot-name">Sincerity Cupping Clinic</p>
<address>${biz.address.street}, ${biz.address.locality} ${biz.address.postcode}<br><a href="tel:${biz.telephone}">${biz.phone}</a> · <a href="${wa("Hello, I have a question about cupping.")}" rel="noopener">WhatsApp</a></address>
<p>${hoursLines}<br>Closed only on ${closedDay}</p></div>
<nav aria-label="Appointments"><ul>${MENU.map(item(page.route)).join("")}</ul></nav>
<nav aria-label="More pages"><ul>${MORE.map(item(page.route)).join("")}</ul></nav>
</div>
<div class="wrap foot-small"><p>People of every faith and background are welcome. Cupping is complementary care and is not a replacement for medical advice, diagnosis or treatment. If you have a health condition, speak to your doctor first. <a href="https://www.nccih.nih.gov/health/cupping" rel="noopener">Independent safety information</a></p>
<p>Bookings run on Fresha under Sincerity Ruqyah Centre, at the same address. <a href="/contact/#accessibility">Accessibility help</a></p>
<p>${companyLine}</p></div>
</footer>
<div class="mobile-bar${page.film ? " away" : ""}" role="navigation" aria-label="Quick contact"><a href="tel:${biz.telephone}">${icon("phone")}Call</a><a href="${wa("Hello, I would like to book cupping.")}" rel="noopener">${icon("chat")}WhatsApp</a><a class="btn" href="${page.book || "/#book"}">Book</a></div>`;

/** "40 minutes", "Abu Layla", a postcode and "Monday to Friday 10:00–19:00" never split in the wrong place. Only the words of a page change, never a tag, a
    link or the facts for machines. A postcode and the hours keep their plain characters, so a copied address stays clean. */
export const together = (html) => html.replace(/>[^<]+/g, (words) => words
  .replace(/\b(\d+) (?=(?:minutes|hours|days|cups|reviews)\b)/g, "$1\u00a0").replace(/\b(Ab[ui]) (?=[A-Z])/g, "$1\u00a0")
  .replace(/\b[A-Z]{1,2}\d{1,2} \d[A-Z]{2}\b|(?<=\w )\d\d:\d\d–\d\d:\d\d\b|\bArticle \d+(?:\(\w+\))+[.,:;]?/g, '<span class="nb">$&</span>')
  .replace(/ ﷺ/g, '\u00a0<span class="saw">ﷺ</span>'));

export const render = (page) => `${head(page)}
<body class="${page.body || "inner"}">
${header(page)}
<main id="main" tabindex="-1">
${together(page.main.trim())}
</main>
${together(footer(page))}
</body>
</html>
`;
