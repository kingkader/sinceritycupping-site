// Shared facts and small helpers for every page. All prices, links, dates and numbers come from data/*.json.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const json = (name) => JSON.parse(fs.readFileSync(path.join(root, "data", name), "utf8"));
export const biz = json("business.json");
export const reviews = json("reviews.json");
export const free = json("availability.json");
export const sunnah = json("sunnah-days.json");
/** Buses, trains and journey times, read from Transport for London. */
export const travel = json("journeys.json");
export const buses = (list = travel.buses) => `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;
export const ORIGIN = biz.domain;
/** Opening hours from data/business.json. Days next to each other with the same hours share one line. */
const groups = [];
for (const {day, opens, closes} of biz.openingHours) {
  const last = groups.at(-1);
  if (last && last.opens === opens && last.closes === closes) last.days.push(day); else groups.push({days: [day], opens, closes});
}
export const hours = groups.map((g) => ({...g, label: g.days.length > 2 ? `${g.days[0]} to ${g.days.at(-1)}` : g.days.join(" and "), time: `${g.opens}–${g.closes}`}));
export const hoursLines = hours.map((g) => `${g.label} ${g.time}`).join("<br>");
/** "until 19:00 from Monday to Friday, and until 20:30 on Saturday and Sunday" */
export const closingTimes = hours.map((g) => `until ${g.closes} ${g.days.length > 2 ? "from" : "on"} ${g.label}`).join(", and ");
/** "25 December": the one day of the year the clinic is shut (the owner, 22 December 2026). Bank holidays and New Year are normal days. */
export const closedDay = new Date(`${biz.closedDates[0]}T12:00:00Z`).toLocaleDateString("en-GB", {day: "numeric", month: "long", timeZone: "UTC"});
const weekdays = hours.find((g) => ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].every((day) => g.days.includes(day)));
export const lateWeekdays = weekdays ? `Open until ${weekdays.closes} on weekdays. ` : "";

export const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const service = (id) => biz.services.find((item) => item.id === id);
export const person = (id) => biz.practitioners.find((item) => item.id === id);
export const service_ = service;
/** "Mona, Aisha, Leah and Fatuma": everyone who sees women (or men), in the order of data/business.json. */
export const names = (audience, join = "and") => { const all = biz.practitioners.filter((p) => p.servesAudience === audience).map((p) => p.short); return all.length > 1 ? `${all.slice(0, -1).join(", ")} ${join} ${all.at(-1)}` : all[0]; };
/** Prices, minutes and cups for use inside a sentence. Women and men pay the same; if that ever changes, stop here, because many sentences say so. */
const session = (kind) => {
  const women = service(`women-${kind}`), men = service(`men-${kind}`);
  if (women.price !== men.price || women.cups !== men.cups) throw new Error("Women and men no longer pay the same. Rewrite the sentences that say one price before you render.");
  const [from, to] = [women.durationMinutes, men.durationMinutes].sort((a, b) => a - b);
  return {price: women.price, women: women.durationMinutes, men: men.durationMinutes, range: from === to ? `${from}` : `${from} to ${to}`};
};
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];
const cups = Number(/\d+/.exec(service("women-10").cups)[0]);
export const wet = {...session("10"), cups, cupsWord: WORDS[cups] || String(cups)};
export const full = session("full");

/** Fresha link for one service, straight to one person when an id is given. */
export const book = (serviceId, personId) => {
  const link = service(serviceId).bookingUrl + (personId ? `&eid=${person(personId).freshaId}` : "");
  return esc(link);
};
export const wa = (message) => `${biz.whatsappUrl}?text=${encodeURIComponent(message)}`;

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LONG_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const parts = (iso) => { const [y, m, d] = iso.split("-").map(Number); return {y, m, d, w: new Date(Date.UTC(y, m - 1, d)).getUTCDay()}; };
export const shortDate = (iso) => { const p = parts(iso); return `${DAYS[p.w]} ${p.d} ${MONTHS[p.m - 1].slice(0, 3)}`; };
export const fullDate = (iso) => { const p = parts(iso); return `${LONG_DAYS[p.w]} ${p.d} ${MONTHS[p.m - 1]} ${p.y}`; };
export const plainDate = (iso) => { const p = parts(iso); return `${p.d} ${MONTHS[p.m - 1]} ${p.y}`; };

/** An hour before we close on that day. On Fresha the last visit of a day starts 45 minutes before closing. */
const lastCall = (iso) => {
  const weekday = LONG_DAYS[parts(iso).w], open = biz.openingHours.find(({day}) => day === weekday);
  if (!open) throw new Error(`data/availability.json gives ${iso} as a first free day. That is a ${weekday}, and data/business.json has no opening hours for it.`);
  const [hour, minute] = open.closes.split(":").map(Number);
  return [hour - 1, minute].map((n) => String(n).padStart(2, "0")).join(":");
};
/** An empty place. site.js writes "Next available: ..." in it while the day is ahead and the check is fresh, so nobody ever reads an old day, with or without styles. */
export const freeFrom = (id) => (free.firstFree[id]
  ? `<span class="free" data-free="${free.firstFree[id]}" data-checked="${free.checked}" data-by="${lastCall(free.firstFree[id])}" hidden></span>`
  : "");

const PATHS = {
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  out: '<path d="M7 17 17 7M8 7h9v9"/>',
  phone: '<path d="M6.5 4h3l1.5 4-2 1.6a12 12 0 0 0 5.4 5.4l1.6-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4Z"/>',
  chat: '<path d="M12 4a8 8 0 0 0-6.9 12L4 20l4.1-1.1A8 8 0 1 0 12 4Z"/>',
  mail: '<path d="M4 6.5h16v11H4zM4.5 7l7.5 6 7.5-6"/>',
};
export const icon = (name) => `<svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;
/** Addresses arrive escaped (book) or as they are in the data files. Either way, each & is written once as &amp;. */
const inHtml = (href) => href.replace(/&(?!amp;)/g, "&amp;");
export const link = (href, text, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${inHtml(href)}">${text}</a>`;
export const ext = (href, text, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${inHtml(href)}" rel="noopener">${text}</a>`;
