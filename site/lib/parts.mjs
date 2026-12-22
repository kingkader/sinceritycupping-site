// Building blocks shared by several pages.
import fs from "node:fs";
import path from "node:path";
import {biz, wet, full, reviews, sunnah, person, service_, book, freeFrom, shortDate, fullDate, plainDate, esc, icon, ext, link, wa, root} from "./kit.mjs";

export const picture = ({name, tall, alt = "", w, h, tw, th, lazy = true, cls = "", sizes = "100vw"}) => `<picture${cls ? ` class="${cls}"` : ""}>
${tall ? `<source media="(max-aspect-ratio: 1/1)" type="image/avif" srcset="/assets/img/${tall}.avif" width="${tw}" height="${th}">
<source media="(max-aspect-ratio: 1/1)" type="image/webp" srcset="/assets/img/${tall}.webp" width="${tw}" height="${th}">
` : ""}<source type="image/avif" srcset="/assets/img/${name}.avif">
<img src="/assets/img/${name}.webp" alt="${esc(alt)}" width="${w}" height="${h}" sizes="${sizes}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>
</picture>`;

export const pick = (serviceA = "women-10", serviceB = "men-10") => {
  const button = (id) => { const s = service_(id); return ext(book(id), `Book for ${s.audience.toLowerCase()}<small>${s.price} · ${s.durationMinutes} minutes</small>`, "btn"); };
  return `<div class="pick">${button(serviceA)}${button(serviceB)}</div>`;
};
/** Said beside the first Book buttons of a page, so nobody thinks they have landed in the wrong place. */
export const opensFresha = `<p class="opens">Opens Fresha, our booking page. It says Sincerity Ruqyah Centre. That is us.</p>`;

export const stars = (id) => (reviews[id] ? `${reviews[id].score} from ${reviews[id].count} reviews` : "");
const who = (id, serviceId) => {
  const p = person(id);
  return `<li><a href="${book(serviceId, id)}" rel="noopener"><b><span class="sr">See times with </span>${p.short}</b><span class="bits"><span>${p.years} years’ experience</span>${stars(id) ? `<span>${stars(id)}</span>` : ""}${freeFrom(id)}</span>${icon("arrow")}</a></li>`;
};
const team = (audience) => biz.practitioners.filter((p) => p.servesAudience === audience).map((p) => p.id);
export const people = (audience) => `<ul class="who">${team(audience).map((id) => who(id, `${audience === "Women" ? "women" : "men"}-10`)).join("")}</ul>`;
export const cost = (id, label) => { const s = service_(id); return ext(book(id), `<b>${s.price}</b><span><strong>${label}</strong><em>${s.durationMinutes} minutes${s.cups ? "" : ", more areas"}</em></span>${icon("arrow")}`); };
/** Both prices once, for women and men together. */
export const bothPrices = () => `<div class="cost both">${link("/services/", `<b>${wet.price}</b><span><strong>Up to ${wet.cups} cups</strong><em>${wet.women} minutes for women, ${wet.men} for men</em></span>${icon("arrow")}`)}${link("/full-body-cupping/", `<b>${full.price}</b><span><strong>Full body cupping</strong><em>${full.women} minutes for women, ${full.men} for men</em></span>${icon("arrow")}`)}</div>`;
export const costs = (audience) => { const key = audience === "Women" ? "women" : "men"; return `<div class="cost">${cost(`${key}-10`, "Up to 10 cups")}${cost(`${key}-full`, "Full body cupping")}</div>`; };
export const soonest = (audience, note = true) => { const key = audience === "Women" ? "women" : "men"; const s = service_(`${key}-10`); return ext(book(`${key}-10`), `<span>See times <span class="whom">for ${key}</span></span>${note ? `<small>${s.price} <span class="dot">·</span> <span class="nb">${s.cups.toLowerCase()}</span></small>` : ""}`, "btn soon"); };

export const side = (audience, more) => `<div class="side" id="book-${audience.toLowerCase()}"><h3>${audience}</h3>
${people(audience)}
${more}</div>`;
export const freshaNote = () => `<div class="note"><p><strong>Next you see live times on Fresha.</strong> The page says Sincerity Ruqyah Centre. That is us, at the same address.</p></div>`;

/** The one client quote we use, word for word from Google (read on 22 December 2026). The sentence goes on there, so ours ends with "…". */
export const quote = () => `<figure><blockquote>“The room was clean with a lock on the door. I found it to be a relaxing experience…”</blockquote><figcaption>NudratB, on ${ext(reviews.google.url, "Google")}</figcaption></figure>`;
/** The date behind every review number on a page. */
export const reviewsRead = `Review numbers checked on <span class="nb">${plainDate(reviews.checked)}.</span>`;

const DAYNAMES = ["17th", "19th", "21st"];
export const moons = ({lazy = true} = {}) => {
  const [name, ...days] = sunnah.months[0];
  return `<div class="moons" data-sunnah='${esc(JSON.stringify(sunnah.months)).replace(/&quot;/g, '"').replace(/'/g, "&#39;")}'>
${days.map((iso, i) => `<div><img src="/assets/img/phase-${DAYNAMES[i].slice(0, 2)}.webp" alt="The moon on the ${DAYNAMES[i]} night" width="560" height="560"${lazy ? ' loading="lazy" decoding="async"' : ""}><b><time datetime="${iso}">${shortDate(iso)}</time></b><span>${DAYNAMES[i]} of <i data-month>${name}</i></span><em data-gone hidden>This one has passed</em></div>`).join("\n")}
</div>`;
};
export const qa = (items) => items.map(([q, a]) => `<details><summary>${q}</summary><div>${a.map((t) => `<p>${t}</p>`).join("")}</div></details>`).join("\n");

/** Edge colours of every picture, measured by the exporter, so a page can carry on from its picture. */
const edges = JSON.parse(fs.readFileSync(path.join(root, "data/pictures.json"), "utf8"));
const two = (n) => String(n).padStart(2, "0");
/** Page opening: the same clear cup at another hour of the day. hour 0 is night, 54 is morning. */
export const opening = ({hour, h1, lead, extra = "", sky = "night", cls = ""}) => {
  const tall = Math.round((hour / 54) * 46);
  const e = edges[`sky-${two(hour)}`];
  return `<section class="head${hour === 54 ? " flow-on" : ""}${cls ? ` ${cls}` : ""}" data-sky="${sky}" data-clear style="${hour === 54 ? `--floor:${e.wide};--floor-tall:${e.tall};` : ""}--sky:${e.sky};--sky-tall:${e.top}">
<picture><source media="(max-aspect-ratio: 1/1)" type="image/avif" srcset="/assets/img/reel/tall-${two(tall)}.avif" width="960" height="1440"><source type="image/avif" srcset="/assets/img/reel/wide-${two(hour)}.avif"><img src="/assets/img/sky-${two(hour)}.webp" alt="" width="1600" height="900" fetchpriority="high"></picture>
<div class="head-in"><h1>${h1}</h1>
<p class="lead">${lead}</p>
${extra}</div>
</section>`;
};
/** Page opening without a picture, on a plain sky. */
export const plainOpening = ({h1, lead = "", extra = "", sky = "day", cls = ""}) => `<section class="head plain${cls ? ` ${cls}` : ""}" data-sky="${sky}" data-clear>
<div class="head-in"><h1>${h1}</h1>
${lead ? `<p class="lead">${lead}</p>` : ""}
${extra}</div>
</section>`;
/** Heading on the left, words on the right. */
export const row = (title, body, id = "") => `<section class="row"${id ? ` id="${id}"` : ""}><h2>${title}</h2><div>${body}</div></section>`;
export const list = (items, cls = "list") => `<ul class="${cls}">${items.map((text) => `<li>${text}</li>`).join("")}</ul>`;
/** Time passing: each step is a band of the sky, from night to morning. Light words only ever sit on NIGHT colours and dark words on MORNING colours; the change happens in an empty strip. */
const NIGHT = ["#0a1030", "#1b2465", "#37398c", "#6a5298"], TURN = "#a06f9a", MORNING = ["#d09197", "#f3b793", "#fbdcb0", "#fdf3e2", "#ffffff"];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const between = (colours, at) => { const x = at * (colours.length - 1), i = Math.min(Math.floor(x), colours.length - 2), a = rgb(colours[i]), b = rgb(colours[i + 1]); return `#${a.map((v, k) => Math.round(v + (b[k] - v) * (x - i)).toString(16).padStart(2, "0")).join("")}`; };
export const skyline = (steps) => {
  const dark = Math.floor(steps.length / 2);
  return `<ol class="skyline">
${steps.map(([when, body], i) => {
    const night = i < dark, n = night ? i : i - dark, of = night ? dark : steps.length - dark, colours = night ? NIGHT : MORNING;
    const from = between(colours, n / of), to = between(colours, (n + 1) / of);
    const paint = night && i === dark - 1 ? `${from},${to} calc(100% - 7rem),${TURN}` : i === dark ? `${TURN},${from} 5rem,${to}` : `${from},${to}`;
    return `<li class="${night ? "dark" : "pale"}${i === dark - 1 ? " turn" : ""}" data-sky="${night ? "night" : "day"}" data-tint="${between(colours, (n + .5) / of)}" style="background-image:linear-gradient(${paint})"><div class="wrap"><h2>${when}</h2><div>${body}</div></div></li>`;
  }).join("\n")}
</ol>`;
};
export const table = ({caption, head, rows, cls = ""}) => `<div class="scroll"><table${cls ? ` class="${cls}"` : ""}><caption>${caption}</caption><thead><tr>${head.map((t) => `<th scope="col">${t}</th>`).join("")}</tr></thead>
<tbody>${rows.map((r) => { const cells = Array.isArray(r) ? r : r.cells; return `<tr${r.attrs ? ` ${r.attrs}` : ""}>${cells.map((c, i) => (i ? `<td data-label="${esc(head[i])}">${c}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`; }).join("\n")}</tbody></table></div>`;
/** The last thing on every page: book, or ask, while the sun comes up. */
export const closing = ({title = "Book when you are ready.", buttons = pick(), id = "", line = `A question first? ${ext(wa("Hello, I have a question about cupping."), "Message us on WhatsApp")}`} = {}) => `<section class="last"${id ? ` id="${id}"` : ""} data-sky="day"><div class="band"><div class="wrap">
<h2>${title}</h2>
${buttons}
<p>${line}</p>
</div></div>
<div class="scene" data-sky="day" data-clear>${picture({name: "dawn-wide", tall: "dawn-tall", w: 2400, h: 1000, tw: 1080, th: 1200})}</div></section>`;
/** What to do when something goes wrong: two lists side by side, so both are on the screen at once. */
export const calls = (...lists) => `<div class="calls">${lists.map(([title, items]) => `<div><p class="call">${title}</p>${list(items, "list risk")}</div>`).join("")}</div>`;
/** What a session is, in four short sentences. On every page where someone can book. */
export const whatHappens = () => row("What happens", `<p>You lie down. Clear cups go on your skin, and a small hand pump draws the air out.</p><p>Then we make small, shallow cuts with a new blade, and a small amount of blood is drawn. You do not have to look.</p><p>${link("/first-visit/", "See every step")}</p>`);
/** What to know before paying. On every page where someone can book. */
export const beforeYouBook = (extra = []) => row("Before you book", list([
  `<strong>Nothing to eat for six hours before.</strong> Booked for 6pm? Finish eating by 12 noon. Keep drinking water.`,
  `<strong>Diabetes, or insulin?</strong> Ask your doctor before you go without food.`,
  `<strong>Blood thinners, such as warfarin?</strong> Speak to your doctor first.`,
  ...extra,
  `<strong>Anything else?</strong> ${link("/is-hijama-safe/", "See who should ask a doctor first")}.`,
]));
const priceLine = (s) => `<li id="${s.id}">${ext(book(s.id), `<b>${s.price}</b><span><strong>${s.cups ? "Wet cupping" : "Full body cupping"} for ${s.audience.toLowerCase()}</strong><em>${s.durationMinutes} minutes${s.cups ? `, ${s.cups.toLowerCase()}` : ""}</em></span><i class="btn small">See times</i>`)}</li>`;
export const prices = (audience) => `<ul class="prices">${biz.services.filter((s) => !audience || s.audience === audience).map(priceLine).join("\n")}</ul>`;
/** The clean equipment, then the price, across the whole page. */
export const kitThenCost = (audience) => `<section class="kit" data-sky="day"><div class="band"><div class="wrap"><h2><span class="nb">New cups.</span> <span class="nb">New blade.</span> <span class="nb">Every time.</span></h2></div></div>
<div class="scene" data-sky="day" data-clear>${picture({name: "cups-wide", w: 2000, h: 1100, alt: "Five clear cups standing in a row in morning light"})}</div></section>
<section class="costband" data-sky="day"><div class="wrap"><h2>What it costs</h2>${prices(audience)}</div></section>`;
export const checkedLine = (iso, extra = "") => `<p class="checked">Written by Sincerity Cupping Clinic. Last checked <time datetime="${iso}">${plainDate(iso)}</time>.${extra ? ` ${extra}` : ""}</p>`;
export const next = (items) => `<nav class="next" aria-label="Read next"><ul>${items.map(([href, title, text]) => `<li>${link(href, `<b>${title}</b><span>${text}</span>${icon("arrow")}`)}</li>`).join("")}</ul></nav>`;
export {fullDate};
