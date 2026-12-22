// Reads the finished site and stops the release if anything is broken, missing or not allowed.
// Usage: node scripts/check-site.mjs [folder]. "." checks the source folder, "dist" checks what goes live.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import {claimRules} from "./claim-rules.mjs";

const requestedRoot = process.argv[2] || ".";
const root = path.resolve(process.cwd(), requestedRoot);
const origin = "https://sinceritycupping.co.uk";
const clinicId = `${origin}/#clinic`;
const businessTypes = new Set(["LocalBusiness", "HealthAndBeautyBusiness", "MedicalBusiness", "MedicalClinic", "Organization"]);
const notFoundTarget = "/__not-found__";
const htmlFiles = [];
const errors = [];

// Every page for search engines. A page that is not here cannot go live, and a page that is here cannot go missing.
const expectedRoutes = [
  "/",
  "/womens-hijama/",
  "/mens-hijama/",
  "/services/",
  "/full-body-cupping/",
  "/first-visit/",
  "/sunnah-days/",
  "/contact/",
  "/areas/",
  "/about/",
  "/is-hijama-safe/",
  "/what-is-hijama/",
  "/articles/how-to-prepare-for-hijama/",
  "/aftercare/",
  "/blog/",
  "/privacy/",
];
const expectedRouteCount = expectedRoutes.length;

function walk(directory) {
  for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
    if (
      entry.name === "node_modules"
      || entry.name === ".git"
      || (requestedRoot === "." && directory === root && entry.name === "dist")
    ) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute);
    if (entry.isFile() && entry.name.endsWith(".html")) htmlFiles.push(absolute);
  }
}

function attribute(tag, name) {
  return tag.match(new RegExp(`\\b${name}="([^"]*)"`, "i"))?.[1];
}

function relative(file) {
  return path.relative(root, file).split(path.sep).join("/");
}

function routeForFile(file) {
  const filePath = relative(file);
  if (filePath === "index.html") return "/";
  if (filePath.endsWith("/index.html")) return `/${filePath.slice(0, -"index.html".length)}`;
  return `/${filePath}`;
}

function fileForRoute(route) {
  if (route === "/") return path.join(root, "index.html");
  return path.join(root, route.slice(1), "index.html");
}

function report(file, message) {
  errors.push(`${relative(file)}: ${message}`);
}

function inspectSchemaNames(value, file, location = "JSON-LD") {
  if (Array.isArray(value)) {
    value.forEach((item, index) => inspectSchemaNames(item, file, `${location}[${index}]`));
    return;
  }
  if (!value || typeof value !== "object") return;
  if (Object.hasOwn(value, "name") && (typeof value.name !== "string" || !value.name.trim())) {
    report(file, `${location} contains an empty schema name`);
  }
  for (const [key, child] of Object.entries(value)) inspectSchemaNames(child, file, `${location}.${key}`);
}

function schemaNodes(document) {
  return Array.isArray(document?.["@graph"]) ? document["@graph"] : [document];
}

/** Every object inside the structured data, however deep. */
function schemaObjects(value) {
  if (Array.isArray(value)) return value.flatMap(schemaObjects);
  if (!value || typeof value !== "object") return [];
  return [value, ...Object.values(value).flatMap(schemaObjects)];
}

function typesOf(node) {
  return [node["@type"]].flat().filter(Boolean);
}

const THE_CENTRE = JSON.stringify({"@type": "Organization", name: "Sincerity Ruqyah Centre", url: "https://sincerityruqyah.co.uk/"});

/** One clinic, one address, and no reference to something the page does not describe. */
function inspectSchemaEntities(nodes, file) {
  const objects = schemaObjects(nodes);
  // The clinic belongs to the centre (the owner, 22 December 2026). Its parent is the only other organisation a page may name: this name and this web address, nothing else.
  const parent = objects.find((item) => item["@id"] === clinicId && item.parentOrganization)?.parentOrganization;
  const isTheCentre = (item) => item === parent && JSON.stringify(item) === THE_CENTRE;
  const businesses = objects.filter((item) => typesOf(item).some((type) => businessTypes.has(type)) && !isTheCentre(item));
  if (businesses.length !== 1 || businesses[0]["@id"] !== clinicId) {
    report(file, `must describe exactly one business entity, ${clinicId}, and never a second LocalBusiness or HealthAndBeautyBusiness; found ${businesses.map((item) => item["@id"] || item.name).join(", ") || "none"}`);
  }
  const addresses = objects.filter((item) => typesOf(item).includes("PostalAddress"));
  if (addresses.length !== 1 || addresses[0] !== businesses[0]?.address) report(file, "must carry the clinic address once, inside the clinic entity");
  const described = new Set(objects.filter((item) => item["@id"] && Object.keys(item).length > 1).map((item) => item["@id"]));
  for (const item of objects) {
    if (item["@id"] && Object.keys(item).length === 1 && !described.has(item["@id"])) report(file, `JSON-LD refers to ${item["@id"]}, which this page does not describe`);
  }
}

function markdownInternalRoutes(markup) {
  return [...markup.matchAll(/\]\((https:\/\/sinceritycupping\.co\.uk[^)\s]*)\)/g)]
    .map((match) => new URL(match[1]))
    .filter((url) => url.origin === origin)
    .map((url) => `${origin}${url.pathname}`);
}

function internalAnchorHrefs(html) {
  return [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)].map((match) => match[1]);
}

function targetForRootRelative(value) {
  const url = new URL(value.replace(/&amp;/g, "&"), origin);
  if (url.origin !== origin) return null;
  if (url.pathname === "/") return path.join(root, "index.html");
  if (url.pathname.endsWith("/")) return path.join(root, url.pathname.slice(1), "index.html");
  return path.join(root, url.pathname.slice(1));
}

function namedShellRegions(html) {
  return [
    html.match(/<header\b[\s\S]*?<\/header>/i)?.[0],
    html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0],
    html.match(/<(?:nav|div)\b[^>]*class="[^"]*mobile-bar[^"]*"[^>]*>[\s\S]*?<\/(?:nav|div)>/i)?.[0],
  ].filter(Boolean);
}

function inspectClaims(text, label) {
  for (const [name, pattern] of claimRules) {
    const found = text.match(pattern)?.[0];
    if (found) errors.push(`${label}: contains forbidden ${name}: "${found}"`);
  }
}

const idsByFile = new Map();
function hasId(file, id) {
  if (!idsByFile.has(file)) idsByFile.set(file, new Set([...fs.readFileSync(file, "utf8").matchAll(/\bid="([^"]+)"/g)].map((match) => match[1])));
  return idsByFile.get(file).has(id);
}

walk(root);
htmlFiles.sort();

const indexableCanonicals = [];
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const filePath = relative(file);
  const route = routeForFile(file);
  const robotsTags = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .filter((tag) => attribute(tag[0], "name")?.toLowerCase() === "robots");
  const robotsContent = attribute(robotsTags[0]?.[0] || "", "content") || "";
  const noindex = /(?:^|[,\s])noindex(?:$|[,\s])/i.test(robotsContent);
  const isPreview = filePath.startsWith("preview/");
  const isNotFound = filePath === "404.html";
  const isPublished = !isPreview;
  const titleTags = [...html.matchAll(/<title>[\s\S]*?<\/title>/gi)];
  const descriptionTags = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .filter((tag) => attribute(tag[0], "name")?.toLowerCase() === "description");
  const canonicalTags = [...html.matchAll(/<link\b[^>]*>/gi)]
    .filter((tag) => attribute(tag[0], "rel")?.toLowerCase().split(/\s+/).includes("canonical"));
  const h1Count = (html.match(/<h1\b/gi) || []).length;

  if (!/<html\s+lang="en-GB">/i.test(html)) report(file, "missing lang=\"en-GB\"");
  if (titleTags.length !== 1 || titleTags[0][0].replace(/<[^>]+>/g, "").trim().length < 10) report(file, "expected one useful title");
  if (descriptionTags.length !== 1 || (attribute(descriptionTags[0]?.[0] || "", "content") || "").trim().length < 40) report(file, "expected one useful meta description");
  if (h1Count !== 1) report(file, `expected one H1, found ${h1Count}`);

  if (isPublished) {
    for (const href of internalAnchorHrefs(html)) {
      if (/(?:^|\/)index\.html(?:$|[?#])/i.test(href)) report(file, `internal href must be extensionless: ${href}`);
      if (!/^(?:https?:|tel:|mailto:|#|\/)/i.test(href)) report(file, `internal href must be root-relative: ${href}`);
      const [place, id] = href.split("#");
      if (id && (place === "" || (place.startsWith("/") && !place.startsWith("//")))) {
        const target = place === "" ? file : targetForRootRelative(place);
        if (target && fs.existsSync(target) && !hasId(target, id)) report(file, `link goes to a missing part of the page: ${href}`);
      }
    }
    for (const href of [...html.matchAll(/\bhref="([^"]+)"/gi)].map((match) => match[1])) {
      if (!href.startsWith("/") || href.startsWith("//")) continue;
      const target = targetForRootRelative(href);
      if (target && !fs.existsSync(target)) report(file, `unresolved root-relative href: ${href}`);
    }
    for (const image of [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0])) {
      if (!/\balt="[^"]*"/i.test(image)) report(file, "image missing alt text");
      if (!/\bwidth="\d+"/i.test(image)) report(file, "image missing intrinsic width");
      if (!/\bheight="\d+"/i.test(image)) report(file, "image missing intrinsic height");
      const src = attribute(image, "src");
      if (!src) {
        report(file, "image missing src");
      } else if (src.startsWith("/") && !src.startsWith("//")) {
        const target = targetForRootRelative(src);
        if (target && !fs.existsSync(target)) report(file, `unresolved root-relative image: ${src}`);
      }
    }
    const otherFiles = [
      ...[...html.matchAll(/\bsrcset="([^"]+)"/gi)].flatMap((match) => match[1].split(",").map((part) => part.trim().split(/\s+/)[0])),
      ...[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((match) => match[1]),
    ];
    for (const src of otherFiles) {
      const target = src.startsWith("/") ? targetForRootRelative(src) : null;
      if (!target || !fs.existsSync(target)) report(file, `unresolved picture or script: ${src}`);
    }
    inspectClaims(html, filePath);
    for (const region of namedShellRegions(html)) {
      if (/oiid=sv%3A\d+/i.test(region)) report(file, "generic shell hardwires a service-specific booking route");
    }
  }

  if (noindex) {
    if (!isNotFound && !isPreview) report(file, "unexpected noindex page");
    continue;
  }

  if (isNotFound) report(file, "404 must remain noindex");
  if (robotsTags.length > 1) report(file, `expected at most one robots tag, found ${robotsTags.length}`);
  if (canonicalTags.length !== 1) {
    report(file, `expected one canonical, found ${canonicalTags.length}`);
  } else {
    const canonical = attribute(canonicalTags[0][0], "href");
    const expected = `${origin}${route}`;
    if (canonical !== expected) report(file, `canonical must be self-referential (${expected}), found ${canonical}`);
    indexableCanonicals.push(canonical);
  }

  const jsonScripts = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (jsonScripts.length === 0) report(file, "missing JSON-LD");
  const nodes = [];
  jsonScripts.forEach((match, index) => {
    try {
      const document = JSON.parse(match[1]);
      inspectSchemaNames(document, file, `JSON-LD block ${index + 1}`);
      nodes.push(...schemaNodes(document));
    } catch (error) {
      report(file, `invalid JSON-LD block ${index + 1}: ${error.message}`);
    }
  });
  inspectSchemaEntities(nodes, file);
}

const canonicalSet = new Set(indexableCanonicals);
const expectedSet = new Set(expectedRoutes.map((route) => `${origin}${route}`));
const builtRoutes = new Set(htmlFiles.map(routeForFile).filter((route) => !route.startsWith("/preview/") && route !== "/404.html"));
if (canonicalSet.size !== expectedRouteCount) {
  errors.push(`expected exactly ${expectedRouteCount} indexable canonical routes, found ${canonicalSet.size}`);
}
for (const canonical of expectedSet) if (!canonicalSet.has(canonical)) errors.push(`missing exact indexable route: ${canonical}`);
for (const canonical of canonicalSet) if (!expectedSet.has(canonical)) errors.push(`unexpected indexable route: ${canonical}`);
for (const route of builtRoutes) if (!expectedRoutes.includes(route)) errors.push(`unexpected page outside the exact list: ${route}`);
for (const route of expectedRoutes) if (!builtRoutes.has(route)) errors.push(`missing exact published page: ${route}`);

const robotsPath = path.join(root, "robots.txt");
const sitemapPath = path.join(root, "sitemap.xml");
const redirectsPath = path.join(root, "_redirects");
const calendarPath = path.join(root, "sunnah-days.ics");
if (!fs.existsSync(robotsPath)) errors.push("missing robots.txt");
if (!fs.existsSync(sitemapPath)) errors.push("missing sitemap.xml");
if (!fs.existsSync(redirectsPath)) errors.push("missing _redirects");
if (!fs.existsSync(calendarPath)) errors.push("missing sunnah-days.ics");
for (const filename of ["llms.txt", "llms-full.txt"]) {
  const llmsPath = path.join(root, filename);
  if (!fs.existsSync(llmsPath)) {
    errors.push(`missing ${filename}`);
    continue;
  }
  const text = fs.readFileSync(llmsPath, "utf8");
  const routes = markdownInternalRoutes(text);
  const routeSet = new Set(routes);
  if (routes.length !== expectedRouteCount) errors.push(`${filename} must contain exactly ${expectedRouteCount} canonical route links, found ${routes.length}`);
  if (routes.length !== routeSet.size) errors.push(`${filename} contains duplicate canonical route links`);
  for (const canonical of canonicalSet) {
    if (!routeSet.has(canonical)) errors.push(`${filename} missing canonical route: ${canonical}`);
  }
  for (const route of routeSet) {
    if (!canonicalSet.has(route)) errors.push(`${filename} contains a non-canonical internal route: ${route}`);
  }
  inspectClaims(text, filename);
}

if (fs.existsSync(robotsPath) && /Disallow:\s*\/(?:\s|$)/im.test(fs.readFileSync(robotsPath, "utf8"))) {
  errors.push("robots.txt blocks crawling");
}

if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, "utf8");
  const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (sitemapUrls.length !== expectedRouteCount) errors.push(`sitemap must contain exactly ${expectedRouteCount} URLs, found ${sitemapUrls.length}`);
  if (new Set(sitemapUrls).size !== sitemapUrls.length) errors.push("sitemap contains duplicate URLs");
  if (canonicalSet.size !== indexableCanonicals.length) errors.push("published HTML contains duplicate canonicals");

  const sitemapSet = new Set(sitemapUrls);
  for (const canonical of canonicalSet) if (!sitemapSet.has(canonical)) errors.push(`canonical missing from sitemap: ${canonical}`);
  for (const loc of sitemapSet) {
    if (!canonicalSet.has(loc)) errors.push(`sitemap URL has no indexable canonical: ${loc}`);
    let url;
    try {
      url = new URL(loc);
    } catch {
      errors.push(`invalid sitemap URL: ${loc}`);
      continue;
    }
    if (url.origin !== origin) errors.push(`sitemap URL uses unexpected origin: ${loc}`);
    if (!fs.existsSync(fileForRoute(url.pathname))) errors.push(`sitemap URL has no built file: ${loc}`);
  }
  if (sitemapSet.has(`${origin}/404.html`)) errors.push("404 must stay out of sitemap");
}

// Redirects win over files at Cloudflare, so a live page must never be a source, and every old address must arrive in one step.
if (fs.existsSync(redirectsPath)) {
  const rules = fs.readFileSync(redirectsPath, "utf8").split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split(/\s+/));
  const sources = new Set();
  for (const [source, target, status] of rules) {
    if (sources.has(source)) errors.push(`_redirects lists ${source} twice`);
    sources.add(source);
    if (!source.startsWith("/")) continue;
    if (builtRoutes.has(source) || builtRoutes.has(`${source}/`)) errors.push(`_redirects would hide a live page: ${source}`);
    if (target === notFoundTarget) {
      if (status !== "302") errors.push(`_redirects guard must use 302: ${source}`);
    } else {
      if (status !== "301") errors.push(`_redirects must use 301 for a moved page: ${source}`);
      if (!builtRoutes.has(target.split("#")[0])) errors.push(`_redirects target is not a live page: ${source} to ${target}`);
    }
  }
  for (const [source, target] of rules) if (sources.has(target)) errors.push(`_redirects makes a chain: ${source} to ${target}`);
  if (fs.existsSync(path.join(root, notFoundTarget.slice(1)))) errors.push(`${notFoundTarget} must not exist`);
}

// The pages are made from site/ and data/, so the same rules hold there.
if (requestedRoot === ".") {
  const sources = ["site/pages", "site/lib", "data"].flatMap((folder) => {
    const directory = path.join(root, folder);
    if (!fs.existsSync(directory)) {
      errors.push(`missing maintained source folder: ${folder}`);
      return [];
    }
    return fs.readdirSync(directory).filter((name) => /\.(?:mjs|json)$/.test(name)).map((name) => `${folder}/${name}`);
  });
  for (const sourcePath of sources) {
    const source = fs.readFileSync(path.join(root, sourcePath), "utf8");
    if (/href=["'][^"']*index\.html/i.test(source)) errors.push(`${sourcePath}: maintained template contains an unclean internal href`);
    inspectClaims(source, sourcePath);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Checked ${htmlFiles.length} HTML file(s). Pages, links, pictures, JSON-LD, claims, redirects, sitemap and both LLM catalogues look OK.`);
