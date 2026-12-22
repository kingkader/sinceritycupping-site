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
/** Opening hours from data/business.json: one line for Monday to Friday, one for the weekend. */
const [monday, , , , , saturday] = biz.openingHours;
export const hours = {weekCloses: monday.closes, weekendCloses: saturday.closes, week: `${monday.opens}–${monday.closes}`, weekend: `${saturday.opens}–${saturday.closes}`};

export const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const service = (id) => biz.services.find((item) => item.id === id);
export const person = (id) => biz.practitioners.find((item) => item.id === id);
export const service_ = service;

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

/** Hidden until the script confirms the date is still ahead and the check is fresh. */
export const freeFrom = (id) => (free.firstFree[id]
  ? `<span class="free" data-free="${free.firstFree[id]}" data-checked="${free.checked}" hidden>Free from <span class="nb">${shortDate(free.firstFree[id])}</span></span>`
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
