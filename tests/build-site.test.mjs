import assert from "node:assert/strict";
import {execFileSync, spawnSync} from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {pageFiles, root} from "./helpers.mjs";

const dist = path.join(root, "dist");

const publicEntries = [
  "index.html",
  "404.html",
  "about",
  "aftercare",
  "areas",
  "articles",
  "assets",
  "blog",
  "contact",
  "first-visit",
  "full-body-cupping",
  "is-hijama-safe",
  "mens-hijama",
  "privacy",
  "services",
  "sunnah-days",
  "what-is-hijama",
  "womens-hijama",
  "apple-touch-icon.png",
  "favicon.ico",
  "favicon.svg",
  "icon.svg",
  "robots.txt",
  "sitemap.xml",
  "sunnah-days.ics",
  "llms.txt",
  "llms-full.txt",
  "_headers",
  "_redirects",
];

const numbered = (count, name) => Array.from({length: count}, (_, i) => name(String(i).padStart(2, "0")));
const assetPaths = [
  "assets/css/style.css",
  "assets/fonts/OFL-AtkinsonHyperlegibleNext.txt",
  "assets/fonts/OFL-Newsreader.txt",
  "assets/fonts/atkinson-next.woff2",
  "assets/fonts/newsreader-display.woff2",
  "assets/js/film.js",
  "assets/js/site.js",
  ...["five-tall", "five-wide", "kit-wide", "night-tall", "night-wide", "sunrise-tall", "sunrise-wide"].flatMap((name) => [`assets/img/${name}.avif`, `assets/img/${name}.webp`]),
  ...["16", "24", "34", "36", "46", "54"].map((hour) => `assets/img/hour-${hour}.webp`),
  ...["17", "19", "21"].map((night) => `assets/img/phase-${night}.webp`),
  ...["00", "11", "14", "27"].map((step) => `assets/img/step-${step}.webp`),
  "assets/img/mark.svg",
  "assets/img/share.jpg",
  "assets/img/sincerity-cupping-logo.svg",
  ...numbered(55, (n) => `assets/img/film/wide-${n}.avif`),
  ...numbered(47, (n) => `assets/img/film/tall-${n}.avif`),
];

const requiredPublicPaths = [
  ...pageFiles,
  ...assetPaths,
  "apple-touch-icon.png",
  "favicon.ico",
  "favicon.svg",
  "icon.svg",
  "robots.txt",
  "sitemap.xml",
  "sunnah-days.ics",
  "llms.txt",
  "llms-full.txt",
  "_headers",
  "_redirects",
];

function filesUnder(directory, prefix = "") {
  return fs.readdirSync(directory, {withFileTypes: true}).flatMap((entry) => {
    const relativePath = path.join(prefix, entry.name);
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) return filesUnder(absolutePath, relativePath);
    return entry.isFile() ? [relativePath] : [];
  });
}

function runBuild(...args) {
  return execFileSync(process.execPath, ["scripts/build-site.mjs", ...args], {
    cwd: root,
    encoding: "utf8",
  });
}

function makeSourceFixtureWithout(missingEntry) {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), "sincerity-build-"));

  for (const relativePath of requiredPublicPaths) {
    if (relativePath === missingEntry) continue;
    const target = path.join(fixture, relativePath);
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.copyFileSync(path.join(root, relativePath), target);
  }

  return fixture;
}

test("build creates the exact public site contract", () => {
  fs.rmSync(dist, {recursive: true, force: true});
  fs.mkdirSync(dist, {recursive: true});
  fs.writeFileSync(path.join(dist, "stale-private-file.txt"), "remove me");

  runBuild();

  assert.equal(pageFiles.length, 17);
  assert.equal(requiredPublicPaths.length, 167);
  assert.deepEqual(fs.readdirSync(dist).sort(), [...publicEntries].sort());
  assert.deepEqual(filesUnder(dist).sort(), [...requiredPublicPaths].sort());

  for (const relativePath of requiredPublicPaths) {
    assert.ok(
      fs.existsSync(path.join(dist, relativePath)),
      `missing required public path: ${relativePath}`,
    );
  }
});

test("build excludes every unallowlisted nested file from dist", (t) => {
  const fixture = makeSourceFixtureWithout("not-a-public-entry");
  const privatePath = path.join(fixture, "assets", "private-credentials.env");
  fs.writeFileSync(privatePath, "DO NOT PUBLISH\n");
  t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

  runBuild(fixture);

  assert.equal(fs.existsSync(path.join(fixture, "dist", "assets", "private-credentials.env")), false);
  assert.deepEqual(filesUnder(path.join(fixture, "dist")).sort(), [...requiredPublicPaths].sort());
});

test("build fails clearly when an allowlisted source entry is missing", (t) => {
  const fixture = makeSourceFixtureWithout("robots.txt");
  t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

  const result = spawnSync(
    process.execPath,
    ["scripts/build-site.mjs", fixture],
    {cwd: root, encoding: "utf8"},
  );

  assert.equal(result.status, 1, result.stderr || result.stdout);
  assert.match(result.stderr, /Missing public site entries: robots\.txt/);
});

test("build rejects nested public symlinks before touching dist", (t) => {
  const fixture = makeSourceFixtureWithout("not-a-public-entry");
  const privateSource = path.join(fixture, "private-source.txt");
  const publicLink = path.join(fixture, "assets", "nested", "leak.txt");
  const distSentinel = path.join(fixture, "dist", "sentinel.txt");
  fs.writeFileSync(privateSource, "PRIVATE SENTINEL\n");
  fs.mkdirSync(path.dirname(publicLink), {recursive: true});
  fs.symlinkSync("../../private-source.txt", publicLink);
  fs.mkdirSync(path.dirname(distSentinel), {recursive: true});
  fs.writeFileSync(distSentinel, "UNCHANGED DIST\n");
  t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

  const result = spawnSync(
    process.execPath,
    ["scripts/build-site.mjs", fixture],
    {cwd: root, encoding: "utf8"},
  );

  assert.equal(result.status, 1, result.stderr || result.stdout);
  assert.match(result.stderr, /symbolic link.*assets[\\/]nested[\\/]leak\.txt/i);
  assert.equal(fs.readFileSync(distSentinel, "utf8"), "UNCHANGED DIST\n");
  assert.equal(fs.existsSync(path.join(fixture, "dist", "assets", "nested", "leak.txt")), false);
});

test("build rejects a broken top-level public symlink before touching dist", (t) => {
  const fixture = makeSourceFixtureWithout("not-a-public-entry");
  const publicEntry = path.join(fixture, "privacy");
  const distSentinel = path.join(fixture, "dist", "sentinel.txt");
  fs.rmSync(publicEntry, {recursive: true});
  fs.symlinkSync("missing-private-directory", publicEntry, "dir");
  fs.mkdirSync(path.dirname(distSentinel), {recursive: true});
  fs.writeFileSync(distSentinel, "UNCHANGED DIST\n");
  t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

  const result = spawnSync(
    process.execPath,
    ["scripts/build-site.mjs", fixture],
    {cwd: root, encoding: "utf8"},
  );

  assert.equal(result.status, 1, result.stderr || result.stdout);
  assert.match(result.stderr, /symbolic links?: privacy/i);
  assert.equal(fs.readFileSync(distSentinel, "utf8"), "UNCHANGED DIST\n");
});

test("source check excludes the generated dist directory", () => {
  runBuild();

  const output = execFileSync(process.execPath, ["scripts/check-site.mjs", "."], {
    cwd: root,
    encoding: "utf8",
  });

  assert.match(output, /^Checked 18 HTML file\(s\)\./);
});

test("every public asset is used by a page, so no forgotten file goes live", () => {
  const sources = [...pageFiles, "assets/css/style.css", "assets/js/film.js"].map((file) => fs.readFileSync(path.join(root, file), "utf8")).join("\n");
  for (const asset of assetPaths) {
    if (/\/film\/(?:wide|tall)-\d\d\.avif$/.test(asset) || /\/OFL-/.test(asset)) continue; // film.js builds these names; licences travel with the fonts
    assert.ok(sources.includes(`/${asset}`), `nothing uses ${asset}`);
  }
});
