// Every public page, in the order used by the sitemap. The day each page last changed is kept in data/page-modified.json.
import fs from "node:fs";
import path from "node:path";
import {root} from "../lib/kit.mjs";
import home from "./home.mjs";
import women from "./women.mjs";
import men from "./men.mjs";
import prices from "./prices.mjs";
import fullBody from "./full-body.mjs";
import firstVisit from "./first-visit.mjs";
import sunnahDays from "./sunnah-days.mjs";
import contact from "./contact.mjs";
import areas from "./areas.mjs";
import about from "./about.mjs";
import safe from "./safe.mjs";
import whatIs from "./what-is.mjs";
import prepare from "./prepare.mjs";
import aftercare from "./aftercare.mjs";
import guides from "./guides.mjs";
import privacy from "./privacy.mjs";
import missing from "./missing.mjs";

const pages = [home, women, men, prices, fullBody, firstVisit, sunnahDays, contact, areas, about, safe, whatIs, prepare, aftercare, guides, privacy, missing];
const dates = JSON.parse(fs.readFileSync(path.join(root, "data/page-modified.json"), "utf8"));
for (const page of pages.filter((item) => !item.noindex)) {
  if (!dates[page.route]) throw new Error(`Add the date ${page.route} last changed to data/page-modified.json`);
  page.modified = dates[page.route];
}
export default pages;
