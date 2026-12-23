import assert from "node:assert/strict";
import {execFileSync, spawnSync} from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {after, before, test} from "node:test";
import {anchors, clinicId, data, headingOf, htmlFilesUnder, jsonLd, mainOf, metaDescription, nodesOfType, origin, page, pageFiles, read, root, routes, schemaNodes, shellOf, titleOf, visibleText} from "./helpers.mjs";
import {claimRules} from "../scripts/claim-rules.mjs";

const publicEntries = [
  ...new Set(pageFiles.map((file) => file.split("/")[0])), "assets", "apple-touch-icon.png", "favicon.ico", "favicon.svg", "icon.svg", "robots.txt", "sitemap.xml", "sunnah-days.ics", "llms.txt", "llms-full.txt", "_headers", "_redirects",
];
const canonical = (route) => `${origin}${route}`;
const noindex = (html) => /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);

let fixture;
let builtRoot;

before(() => {
  fixture = fs.mkdtempSync(path.join(os.tmpdir(), "sincerity-published-"));
  for (const entry of publicEntries) fs.cpSync(path.join(root, entry), path.join(fixture, entry), {recursive: true});
  execFileSync(process.execPath, [path.join(root, "scripts", "build-site.mjs"), fixture], {cwd: root, encoding: "utf8"});
  builtRoot = path.join(fixture, "dist");
});

after(() => {
  if (fixture) fs.rmSync(fixture, {recursive: true, force: true});
});

const readFrom = (directory, relativePath) => fs.readFileSync(path.join(directory, relativePath), "utf8");
const builtPages = () => htmlFilesUnder(builtRoot).map((file) => ({relative: path.relative(builtRoot, file).split(path.sep).join("/"), html: fs.readFileSync(file, "utf8")}));
const routeOf = (relative) => (relative === "index.html" ? "/" : `/${relative.replace(/index\.html$/, "")}`);
const targetOf = (href, directory = builtRoot) => {
  const {pathname} = new URL(href, origin);
  return path.join(directory, pathname.endsWith("/") ? `${pathname.slice(1)}index.html` : pathname.slice(1));
};

function assertNoEmptySchemaNames(value, label) {
  if (Array.isArray(value)) return value.forEach((item) => assertNoEmptySchemaNames(item, label));
  if (!value || typeof value !== "object") return;
  if (Object.hasOwn(value, "name")) assert.ok(typeof value.name === "string" && value.name.trim(), `${label}: empty schema name`);
  Object.values(value).forEach((child) => assertNoEmptySchemaNames(child, label));
}

function sitemapEntries(markup) {
  return [...markup.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>[\s\S]*?<\/url>/g)].map((match) => ({loc: match[1], lastmod: match[2]}));
}

function markdownInternalRoutes(markup) {
  return [...markup.matchAll(/\]\((https:\/\/sinceritycupping\.co\.uk[^)\s]*)\)/g)].map((match) => new URL(match[1])).map((url) => `${url.origin}${url.pathname}`);
}

/** A copy of the finished site to break on purpose. */
function brokenCopy(t, change) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "sincerity-checker-"));
  t.after(() => fs.rmSync(directory, {recursive: true, force: true}));
  fs.cpSync(builtRoot, directory, {recursive: true});
  const edit = (file, from, to) => {
    const before = readFrom(directory, file);
    const changed = before.replace(from, to);
    assert.notEqual(changed, before, `the fixture did not change ${file}`);
    fs.writeFileSync(path.join(directory, file), changed);
  };
  change({directory, edit});
  return directory;
}
const runChecker = (directory) => spawnSync(process.execPath, [path.join(root, "scripts", "check-site.mjs"), directory], {cwd: root, encoding: "utf8"});
function assertRefused(t, change, message, label = String(message)) {
  const result = runChecker(brokenCopy(t, change));
  assert.equal(result.status, 1, `the checker let this through: ${label}`);
  assert.match(result.stderr, message, label);
}

test("the build exposes exactly 16 indexable routes with complete self-consistent metadata", () => {
  assert.equal(htmlFilesUnder(root).length, 18, "source HTML contract changed");
  assert.deepEqual(builtPages().map(({relative}) => relative).sort(), [...pageFiles].sort(), "dist HTML contract changed");
  const indexable = builtPages().filter(({html}) => !noindex(html));
  assert.deepEqual(indexable.map(({relative}) => routeOf(relative)).sort(), [...routes].sort(), "indexable route contract changed");

  for (const {relative, html} of indexable) {
    assert.match(html, /<html\s+lang="en-GB">/i, `${relative}: wrong or missing language`);
    for (const [name, pattern] of [["title", /<title>[\s\S]*?<\/title>/gi], ["description", /<meta\s+name="description"\s+content="[^"]+">/gi], ["canonical", /<link\s+rel="canonical"\s+href="[^"]+">/gi], ["H1", /<h1\b/gi]]) {
      assert.equal((html.match(pattern) ?? []).length, 1, `${relative}: expected one ${name}`);
    }
    assert.ok(titleOf(html).length >= 25 && titleOf(html).length <= 70, `${relative}: title length ${titleOf(html).length}`);
    assert.ok(metaDescription(html).length >= 110 && metaDescription(html).length <= 165, `${relative}: description length ${metaDescription(html).length}`);
    assert.equal(html.match(/<link rel="canonical" href="([^"]+)">/)[1], canonical(routeOf(relative)), `${relative}: canonical is not self-referential`);
    const documents = jsonLd(html, relative);
    assert.equal(documents.length, 1, `${relative}: one linked record`);
    documents.forEach((document) => assertNoEmptySchemaNames(document, relative));
    for (const [name, pattern] of claimRules) assert.doesNotMatch(html, pattern, `${relative}: ${name}`);
    for (const {href} of anchors(html)) assert.doesNotMatch(href, /(?:^|\/)index\.html(?:$|[?#])/i, `${relative}: unclean internal href ${href}`);
  }
});

test("sitemap, indexable canonicals and built files have exact one-to-one route parity", () => {
  const locs = sitemapEntries(readFrom(builtRoot, "sitemap.xml")).map(({loc}) => loc);
  assert.deepEqual(locs, routes.map(canonical));
  const canonicals = builtPages().filter(({html}) => !noindex(html)).map(({html}) => html.match(/<link rel="canonical" href="([^"]+)"/)[1]);
  assert.deepEqual([...canonicals].sort(), [...locs].sort());
  for (const loc of locs) assert.ok(fs.existsSync(targetOf(loc)), `${loc}: no built page`);
  const notFound = readFrom(builtRoot, "404.html");
  assert.ok(noindex(notFound));
  assert.doesNotMatch(notFound, /rel="canonical"|application\/ld\+json/, "the error page must not claim to be a page of its own");
});

test("both LLM route catalogues exactly match every canonical sitemap route", () => {
  for (const filename of ["llms.txt", "llms-full.txt"]) assert.deepEqual(markdownInternalRoutes(readFrom(builtRoot, filename)), routes.map(canonical), `${filename}: route catalogue drift`);
});

test("the text for AI assistants carries every page's own words, in full", () => {
  const full = readFrom(builtRoot, "llms-full.txt");
  const plain = full.replace(/ \((?:https?|mailto|tel):[^)\s]*\)/g, "").replace(/[*#]/g, " ").replace(/\s+/g, " ");
  let checked = 0;
  for (const route of routes) {
    assert.ok(plain.includes(headingOf(page(route))), `${route}: heading missing from llms-full.txt`);
    // The closing booking section is left out there on purpose: the price list at the top of the file has every booking link.
    const own = mainOf(page(route)).replace(/<section class="last"[\s\S]*?<\/section>/g, "");
    for (const [, words] of own.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
      const text = visibleText(words).replace(/ ([.,;:)])/g, "$1").replace(/\( /g, "(");
      if (!text || /Message us on WhatsApp$|See times with/.test(text)) continue;
      // A button to download the dates is written out as an address there.
      if (text === "Add them all to your calendar") { assert.ok(full.includes(`Calendar file with every date: ${origin}/sunnah-days.ics`)); continue; }
      assert.ok(plain.includes(text), `${route}: missing from llms-full.txt: ${text}`);
      checked += 1;
    }
  }
  assert.ok(checked > 150, `only ${checked} paragraphs were compared`);
});

test("the text for AI assistants never says what a page keeps hidden, and its tables and lists stay whole", () => {
  const full = readFrom(builtRoot, "llms-full.txt");
  let hidden = 0;
  for (const route of routes) for (const [, , words] of mainOf(page(route)).matchAll(/<(em|p|div|li|a|span)\b[^>]*\shidden(?=[\s>])[^>]*>([\s\S]*?)<\/\1>/g)) {
    hidden += 1;
    // A hidden place is empty. site.js writes its words once they are true, so a program that reads the page without styles or scripts never meets them too early or too late.
    assert.equal(visibleText(words), "", `${route}: words that may not be true stand hidden in the page`);
  }
  assert.ok(hidden >= 21, `only ${hidden} hidden places were found: three moons on two pages and fifteen first free days`);
  for (const words of ["This one has passed", "Next available"]) {
    assert.ok(read("assets/js/site.js").includes(words), `site.js no longer writes: ${words}`);
    for (const [name, text] of [["llms-full.txt", full], ["llms.txt", readFrom(builtRoot, "llms.txt")], ...routes.map((route) => [route, page(route)])]) assert.ok(!text.includes(words), `${name} says too early: ${words}`);
  }
  const lines = full.split("\n");
  // A table is one block: name row, divider, rows. A blank line inside cuts it in half for the reader.
  const tables = lines.flatMap((line, i) => (/^\|(?:---\|)+$/.test(line) ? [i] : []));
  assert.equal(tables.length, routes.reduce((sum, route) => sum + (mainOf(page(route)).match(/<thead>/g) ?? []).length, 0), "every table is there");
  for (const i of tables) assert.ok(/^\|/.test(lines[i - 1]) && /^\|/.test(lines[i + 1]), `a table is cut in half: ${lines[i - 1]}`);
  for (const line of lines) assert.ok(!/£\d+: .*£\d+: /.test(line), `two prices on one line: ${line}`);
  for (const line of lines) assert.doesNotMatch(line, /^\(https?:/, "an address on a line of its own, away from its words");
});

test("all published shells use clean global routes and safe generic booking controls", () => {
  for (const {relative, html} of builtPages()) {
    const {header, footer, mobile} = shellOf(html);
    const hrefFor = (region, text) => anchors(region).find((link) => link.text === text)?.href;
    assert.equal(hrefFor(header, "Prices"), "/services/", `${relative}: prices`);
    assert.equal(hrefFor(footer, "Getting here"), "/areas/", `${relative}: getting here`);
    assert.equal(hrefFor(footer, "Accessibility help"), "/contact/#accessibility", `${relative}: accessibility help`);
    assert.deepEqual(anchors(mobile).map(({text}) => text), ["Call", "WhatsApp", "Book"], `${relative}: phone bar`);
    for (const [label, region] of Object.entries({header, footer, mobile})) assert.doesNotMatch(region, /oiid=sv%3A/i, `${relative}: ${label} hardwires one service`);
  }
});

test("every internal link, picture and script on the finished site opens a real file", () => {
  for (const {relative, html} of builtPages()) {
    let links = 0;
    for (const [image] of html.matchAll(/<img\b[^>]*>/gi)) {
      assert.match(image, /\balt="[^"]*"/i, `${relative}: image missing alt text`);
      assert.match(image, /\bwidth="\d+"/i, `${relative}: image missing intrinsic width`);
      assert.match(image, /\bheight="\d+"/i, `${relative}: image missing intrinsic height`);
    }
    const addresses = [...html.matchAll(/\b(?:href|src|srcset)="(\/[^"]*)"/gi)].map((match) => match[1]);
    for (const address of addresses) {
      const target = targetOf(address);
      assert.ok(fs.existsSync(target), `${relative}: nothing at ${address}`);
      const id = address.split("#")[1];
      if (id) assert.ok(fs.readFileSync(target, "utf8").includes(`id="${id}"`), `${relative}: nothing called ${id} on ${address}`);
      links += 1;
    }
    assert.ok(links >= 25, `${relative}: only ${links} addresses were checked`);
  }
});

test("each page describes one clinic, one address and only things it really describes", () => {
  const business = data("business");
  for (const route of routes) {
    const html = page(route);
    const [clinic, ...others] = nodesOfType(html, "HealthAndBeautyBusiness");
    assert.ok(clinic && !others.length, `${route}: one clinic record`);
    assert.equal(clinic["@id"], clinicId);
    assert.equal(clinic.name, "Sincerity Cupping Clinic");
    assert.equal(clinic.telephone, "+447552540000");
    assert.deepEqual(clinic.address, {"@type": "PostalAddress", streetAddress: "330 Streatham High Rd", addressLocality: "London", postalCode: "SW16 6HH", addressCountry: "GB"});
    assert.deepEqual(clinic.geo, {"@type": "GeoCoordinates", latitude: business.geo.latitude, longitude: business.geo.longitude});
    assert.equal(JSON.stringify(jsonLd(html)).match(/"PostalAddress"/g).length, 1, `${route}: one address`);
  }
  const offers = nodesOfType(page("/"), "HealthAndBeautyBusiness")[0].hasOfferCatalog.itemListElement;
  assert.deepEqual(offers.map(({price, priceCurrency, url}) => [`£${price}`, priceCurrency, url]), business.services.map(({price, bookingUrl}) => [price, "GBP", bookingUrl]));
});

test("breadcrumbs name real pages and end on the page itself", () => {
  for (const route of routes.filter((item) => item !== "/")) {
    const [crumbs] = nodesOfType(page(route), "BreadcrumbList");
    const items = crumbs.itemListElement;
    assert.deepEqual(items.map(({position}) => position), items.map((_, i) => i + 1), route);
    assert.equal(items[0].item, canonical("/"));
    assert.equal(items.at(-1).item, canonical(route));
    for (const {item} of items) assert.ok(routes.map(canonical).includes(item), `${route}: ${item}`);
  }
});

test("Getting here shows one clinic, and exactly the journeys Transport for London gave us", () => {
  const travel = data("journeys");
  const html = readFrom(builtRoot, "areas/index.html");
  const main = mainOf(html).replaceAll("\u00a0", " "); // "20 minutes" holds a space that never breaks; read it as a plain one
  const text = visibleText(main);
  assert.match(text, /We are one hijama \(wet cupping\) clinic, by Streatham station\./);
  assert.match(text, /Every appointment is at the clinic\./);
  // Three tables, shortest journeys first. Together they hold every place once.
  const tables = [...main.matchAll(/<table class="trips">[\s\S]*?<\/table>/g)].map(([table]) => table);
  const groups = tables.map((table) => [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].slice(1).map(([, row]) => [...row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)].map(([, cell]) => visibleText(cell))));
  assert.deepEqual(groups.flat(), travel.places.map(({from, how, which, minutes}) => [from, how, which, `${minutes} min`]));
  assert.equal(groups.flat().length, 20);
  assert.equal(groups.length, 3);
  [["Under 20 minutes", 0, 20], ["20 to 29 minutes", 20, 30], ["30 minutes or more", 30, Infinity]].forEach(([title, from, to], i) => {
    assert.ok(main.includes(`<h2>${title}</h2><div><div class="scroll">${tables[i]}`), `${title}: heading and table do not belong together`);
    for (const [place, , , time] of groups[i]) assert.ok(Number.parseInt(time, 10) >= from && Number.parseInt(time, 10) < to, `${place} takes ${time}: wrong table`);
    assert.match(tables[i], new RegExp(`<caption>${groups[i].length} places, door to door</caption>`));
  });
  assert.match(text, /The Transport for London journey planner, for a Tuesday in January at about 11:00\./);
  const maps = anchors(html).map(({href}) => href).filter((href) => href.startsWith("https://www.google.com/maps"));
  assert.deepEqual(new Set(maps), new Set([data("business").googleMapsUrl]), "directions must lead to the one clinic");
  assert.ok(anchors(main).some(({href}) => /^https:\/\/tfl\.gov\.uk\/plan-a-journey/.test(href)), "a live planner link is needed");
  assert.equal(schemaNodes(html).filter((node) => node["@type"] === "BreadcrumbList").length, 1);
});

test("the site checker passes the finished site", () => {
  const result = runChecker(builtRoot);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^Checked 17 HTML file\(s\)\./);
});

test("the site checker rejects broken page basics", (t) => {
  assertRefused(t, ({edit}) => edit("about/index.html", 'lang="en-GB"', 'lang="en-US"'), /about\/index\.html: missing lang="en-GB"/);
  assertRefused(t, ({edit}) => edit("about/index.html", "</main>", "<h1>Second</h1></main>"), /about\/index\.html: expected one H1, found 2/);
  assertRefused(t, ({edit}) => edit("about/index.html", /<title>[\s\S]*?<\/title>/, "<title>About</title>"), /expected one useful title/);
  assertRefused(t, ({edit}) => edit("about/index.html", '"name":"Sincerity Cupping Clinic"', '"name":""'), /contains an empty schema name/);
  assertRefused(t, ({edit}) => edit("about/index.html", '{"@context"', '{"@context'), /invalid JSON-LD block 1/);
  assertRefused(t, ({edit}) => edit("about/index.html", 'href="/womens-hijama/"', 'href="/womens-hijama/index.html"'), /internal href must be extensionless/);
});

test("the site checker rejects missing image details and dead links", (t) => {
  assertRefused(t, ({edit}) => edit("about/index.html", "</main>", '<a href="/missing/">Missing</a></main>'), /unresolved root-relative href: \/missing\//);
  assertRefused(t, ({edit}) => edit("about/index.html", "</main>", '<a href="/contact/#nowhere">Missing</a></main>'), /link goes to a missing part of the page: \/contact\/#nowhere/);
  assertRefused(t, ({edit}) => edit("about/index.html", "</main>", '<img src="/missing.png"></main>'), /image missing alt text[\s\S]*image missing intrinsic width[\s\S]*image missing intrinsic height[\s\S]*unresolved root-relative image: \/missing\.png/);
  assertRefused(t, ({directory}) => fs.rmSync(path.join(directory, "assets/img/reel/wide-36.avif")), /about\/index\.html: unresolved picture or script: \/assets\/img\/reel\/wide-36\.avif/);
});

test("the site checker rejects a missing page, an extra page and a hidden page", (t) => {
  assertRefused(t, ({directory}) => fs.rmSync(path.join(directory, "sunnah-days"), {recursive: true}), /missing exact indexable route: https:\/\/sinceritycupping\.co\.uk\/sunnah-days\/[\s\S]*missing exact published page: \/sunnah-days\//);
  assertRefused(t, ({directory}) => fs.cpSync(path.join(directory, "areas/index.html"), path.join(directory, "areas/balham/index.html")), /unexpected page outside the exact list: \/areas\/balham\//);
  assertRefused(t, ({edit}) => edit("sunnah-days/index.html", "index, follow", "noindex, follow"), /sunnah-days\/index\.html: unexpected noindex page/);
});

test("the site checker rejects a canonical that points to another page", (t) => {
  assertRefused(t, ({edit}) => edit("mens-hijama/index.html", `<link rel="canonical" href="${origin}/mens-hijama/">`, `<link rel="canonical" href="${origin}/womens-hijama/">`), /mens-hijama\/index\.html: canonical must be self-referential/);
});

test("the site checker rejects a second clinic, a second address and loose references", (t) => {
  const second = '"@graph":[{"@type":"HealthAndBeautyBusiness","@id":"https://sinceritycupping.co.uk/areas/#balham","name":"Balham clinic","address":{"@type":"PostalAddress","name":"Balham"}},';
  assertRefused(t, ({edit}) => edit("areas/index.html", '"@graph":[', second), /areas\/index\.html: must describe exactly one business entity[\s\S]*must carry the clinic address once/);
  // The centre may stand as the clinic's parent, by name and web address only. Any other parent is a second business.
  const parent = '"parentOrganization":{"@type":"Organization","name":"Sincerity Ruqyah Centre","url":"https://sincerityruqyah.co.uk/"}';
  assertRefused(t, ({edit}) => edit("index.html", parent, parent.replace("Sincerity Ruqyah Centre", "Another Clinic")), /index\.html: must describe exactly one business entity/);
  assertRefused(t, ({edit}) => edit("index.html", parent, parent.replace('"url"', '"telephone":"07399 880009","url"')), /index\.html: must describe exactly one business entity/);
  assertRefused(t, ({edit}) => edit("areas/index.html", '"@type":"WebPage"', `"@type":"WebPage",${parent}`), /areas\/index\.html: must describe exactly one business entity/);
  assertRefused(t, ({edit}) => edit("areas/index.html", '"@type":"WebPage"', '"@type":"WebPage","subjectOf":{"@type":"LocalBusiness","name":"Nested Balham clinic"}'), /must describe exactly one business entity/, "nested business");
  assertRefused(t, ({edit}) => edit("areas/index.html", '"about":{"@id":"https://sinceritycupping.co.uk/#clinic"}', '"about":{"@id":"https://sinceritycupping.co.uk/#other"}'), /refers to https:\/\/sinceritycupping\.co\.uk\/#other, which this page does not describe/);
});

test("the site checker validates both LLM catalogues against the canonical route set", (t) => {
  for (const filename of ["llms.txt", "llms-full.txt"]) {
    assertRefused(t, ({edit}) => edit(filename, /^.*\]\(https:\/\/sinceritycupping\.co\.uk\/areas\/\).*$/m, ""), new RegExp(`${filename.replace(".", "\\.")} missing canonical route: https://sinceritycupping\\.co\\.uk/areas/`));
    assertRefused(t, ({directory}) => fs.appendFileSync(path.join(directory, filename), `\n- [Balham](${origin}/areas/balham/)\n`), new RegExp(`${filename.replace(".", "\\.")} contains a non-canonical internal route: https://sinceritycupping\\.co\\.uk/areas/balham/`));
  }
});

test("the site checker rejects unsupported claims on a page and in the text files", (t) => {
  for (const [copy, rule] of [
    ["Together the practitioners bring over forty years of experience.", /unsupported practitioner experience claim/],
    ["Appointments take place in a private women-only room.", /unsupported exclusive setting claim/],
    ["This clinic space is reserved exclusively for men.", /unsupported exclusive setting claim/],
    ["Hijama helps your body detox.", /health promise/],
    ["More than 100+ public reviews.", /rounded review count/],
  ]) {
    assertRefused(t, ({edit}) => edit("index.html", "</main>", `<p>${copy}</p></main>`), rule, copy);
    assertRefused(t, ({directory}) => fs.appendFileSync(path.join(directory, "llms.txt"), `\n${copy}\n`), rule, `llms.txt: ${copy}`);
  }
});

test("the site checker rejects redirects that hide a page, lead nowhere or take two steps", (t) => {
  const add = (line) => ({directory}) => fs.appendFileSync(path.join(directory, "_redirects"), `${line}\n`);
  assertRefused(t, add("/about/ /contact/ 301"), /_redirects would hide a live page: \/about\//);
  assertRefused(t, add("/old/ /nowhere/ 301"), /_redirects target is not a live page: \/old\/ to \/nowhere\//);
  assertRefused(t, add("/older/ /articles/ 301"), /_redirects makes a chain: \/older\/ to \/articles\//);
  assertRefused(t, add("/old/ /contact/ 302"), /_redirects must use 301 for a moved page: \/old\//);
  assertRefused(t, add("/home-2/ / 301"), /_redirects lists \/home-2\/ twice/);
  assertRefused(t, ({edit}) => edit("_redirects", "/data/* /__not-found__ 302", "/data/* /__not-found__ 301"), /_redirects guard must use 302: \/data\/\*/);
});

test("the site checker rejects a sitemap or robots file that hides pages from Google", (t) => {
  assertRefused(t, ({edit}) => edit("sitemap.xml", /^.*\/first-visit\/.*\n/m, ""), /canonical missing from sitemap: https:\/\/sinceritycupping\.co\.uk\/first-visit\//);
  assertRefused(t, ({directory}) => fs.appendFileSync(path.join(directory, "robots.txt"), "\nUser-agent: Googlebot\nDisallow: /\n"), /robots\.txt blocks crawling/);
  assert.match(read("robots.txt"), /Sitemap: https:\/\/sinceritycupping\.co\.uk\/sitemap\.xml/);
});
