// Writes every public page, the sitemap, the calendar and both text files for AI assistants from site/ and data/. It never publishes anything.
// Usage: node scripts/render-site.mjs [output folder]
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath, pathToFileURL} from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.resolve(process.argv[2] || root);
const load = (file) => import(pathToFileURL(path.join(root, file)));
const {render} = await load("site/lib/layout.mjs");
const {default: pages} = await load("site/pages/index.mjs");
const {sitemap, calendar, llms, llmsFull} = await load("site/lib/feeds.mjs");

const write = (file, text) => { const target = path.join(out, file); fs.mkdirSync(path.dirname(target), {recursive: true}); fs.writeFileSync(target, text); };
for (const page of pages) write(page.file, render(page).replace(/\n{2,}/g, "\n"));
write("sitemap.xml", sitemap(pages));
write("sunnah-days.ics", calendar());
write("llms.txt", llms(pages));
write("llms-full.txt", llmsFull(pages));
console.log(`Wrote ${pages.length} pages, ${pages.filter((page) => !page.noindex).length} for search engines, and 4 files for machines.`);
