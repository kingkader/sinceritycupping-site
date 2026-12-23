// Shared by the test files. The page lists here are written by hand on purpose: they must not come from the code they check.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const origin = "https://sinceritycupping.co.uk";
export const clinicId = `${origin}/#clinic`;
export const nccih = "https://www.nccih.nih.gov/health/cupping";

export const routes = [
  "/", "/womens-hijama/", "/mens-hijama/", "/services/", "/full-body-cupping/", "/first-visit/", "/sunnah-days/", "/contact/",
  "/areas/", "/about/", "/is-hijama-safe/", "/what-is-hijama/", "/articles/how-to-prepare-for-hijama/", "/aftercare/", "/blog/", "/privacy/",
];
export const guides = ["/first-visit/", "/sunnah-days/", "/is-hijama-safe/", "/what-is-hijama/", "/articles/how-to-prepare-for-hijama/", "/aftercare/"];
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** 2026-12-22 as the pages write it: 22 December 2026. */
export const plainDate = (iso) => { const [year, month, day] = iso.split("-").map(Number); return `${day} ${months[month - 1]} ${year}`; };
/** The other way round, so two dates can be compared. */
export const isoDate = (plain) => { const [day, month, year] = plain.split(" "); return `${year}-${String(months.indexOf(month) + 1).padStart(2, "0")}-${day.padStart(2, "0")}`; };
export const fileFor = (route) => (route === "/" ? "index.html" : `${route.slice(1)}index.html`);
export const pageFiles = [...routes.map(fileFor), "404.html"];

export const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");
export const data = (name) => JSON.parse(read(`data/${name}.json`));
export const page = (route) => read(fileFor(route));
export const everyPage = () => pageFiles.map((file) => ({file, source: read(file)}));

export const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const decode = (value) => value.replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
export const attribute = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`, "i"))?.[1];

export function visibleText(markup) {
  return decode(markup
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<wbr>/gi, "") // a place where a long word may break: nobody sees or hears it
    .replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

export const mainOf = (markup) => markup.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? "";
export const metaDescription = (markup) => decode(markup.match(/<meta name="description" content="([^"]*)">/i)?.[1] ?? "");
export const titleOf = (markup) => visibleText(markup.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "");
export const headingOf = (markup) => visibleText(markup.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "");

export function anchors(markup) {
  return [...markup.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((match) => ({
    href: decode(match[1].match(/\bhref="([^"]+)"/i)?.[1] ?? ""),
    text: visibleText(match[2]),
    tag: match[1],
  }));
}

/** The header, footer and phone bar: the same on every page, so they may never point at one service. */
export function shellOf(markup) {
  const regions = {
    header: markup.match(/<header\b[\s\S]*?<\/header>/i)?.[0],
    footer: markup.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0],
    mobile: markup.match(/<div\b[^>]*class="[^"]*mobile-bar[^"]*"[^>]*>[\s\S]*?<\/div>/i)?.[0],
  };
  for (const [name, region] of Object.entries(regions)) assert.ok(region, `missing ${name}`);
  return regions;
}

export function jsonLd(markup, label = "page") {
  return [...markup.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => {
    try {
      return JSON.parse(match[1]);
    } catch (error) {
      return assert.fail(`${label}: structured data does not parse: ${error.message}`);
    }
  });
}
export const schemaNodes = (markup, label) => jsonLd(markup, label).flatMap((document) => document["@graph"] || [document]);
export const nodesOfType = (markup, type) => schemaNodes(markup).filter((node) => [node["@type"]].flat().includes(type));

export function htmlFilesUnder(directory) {
  return fs.readdirSync(directory, {withFileTypes: true}).flatMap((entry) => {
    if (["node_modules", ".git", "dist"].includes(entry.name)) return [];
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) return htmlFilesUnder(absolute);
    return entry.isFile() && entry.name.endsWith(".html") ? [absolute] : [];
  });
}
