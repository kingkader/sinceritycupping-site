// Copies the exact public files into dist/. A file that is not on this list never goes live.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = path.resolve(process.cwd(), process.argv[2] || ".");
const dist = path.join(root, "dist");
const numbered = (count, name) => Array.from({length: count}, (_, i) => name(String(i).padStart(2, "0")));

const pages = [
  "index.html",
  "404.html",
  "about/index.html",
  "aftercare/index.html",
  "areas/index.html",
  "articles/how-to-prepare-for-hijama/index.html",
  "blog/index.html",
  "contact/index.html",
  "first-visit/index.html",
  "full-body-cupping/index.html",
  "is-hijama-safe/index.html",
  "mens-hijama/index.html",
  "privacy/index.html",
  "services/index.html",
  "sunnah-days/index.html",
  "what-is-hijama/index.html",
  "womens-hijama/index.html",
];
const assets = [
  "assets/css/style.css",
  "assets/fonts/OFL-AtkinsonHyperlegibleNext.txt",
  "assets/fonts/OFL-Newsreader.txt",
  "assets/fonts/atkinson-next.woff2",
  "assets/fonts/newsreader-display.woff2",
  "assets/js/film.js",
  "assets/js/site.js",
  "assets/img/five-tall.avif",
  "assets/img/five-tall.webp",
  "assets/img/five-wide.avif",
  "assets/img/five-wide.webp",
  "assets/img/hour-16.webp",
  "assets/img/hour-24.webp",
  "assets/img/hour-34.webp",
  "assets/img/hour-36.webp",
  "assets/img/hour-46.webp",
  "assets/img/hour-54.webp",
  "assets/img/kit-wide.avif",
  "assets/img/kit-wide.webp",
  "assets/img/mark.svg",
  "assets/img/phase-17.webp",
  "assets/img/phase-19.webp",
  "assets/img/phase-21.webp",
  "assets/img/night-tall.avif",
  "assets/img/night-tall.webp",
  "assets/img/night-wide.avif",
  "assets/img/night-wide.webp",
  "assets/img/share.jpg",
  "assets/img/sincerity-cupping-logo.svg",
  "assets/img/step-00.webp",
  "assets/img/step-11.webp",
  "assets/img/step-14.webp",
  "assets/img/step-27.webp",
  "assets/img/sunrise-tall.avif",
  "assets/img/sunrise-tall.webp",
  "assets/img/sunrise-wide.avif",
  "assets/img/sunrise-wide.webp",
  ...numbered(55, (n) => `assets/img/film/wide-${n}.avif`),
  ...numbered(47, (n) => `assets/img/film/tall-${n}.avif`),
];
const publicFiles = [
  ...pages,
  ...assets,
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
const publicRoots = [...new Set(publicFiles.map((relativePath) => relativePath.split("/")[0]))];

function findSymlinks(absolutePath, relativePath) {
  let stat;
  try {
    stat = fs.lstatSync(absolutePath);
  } catch (error) {
    if (error?.code === "ENOENT") return [];
    throw error;
  }
  if (stat.isSymbolicLink()) return [relativePath];
  if (!stat.isDirectory()) return [];
  return fs.readdirSync(absolutePath)
    .flatMap((name) => findSymlinks(path.join(absolutePath, name), path.join(relativePath, name)));
}

const publicSymlinks = publicRoots.flatMap((entry) => (
  findSymlinks(path.join(root, entry), entry)
));
if (publicSymlinks.length) {
  throw new Error(`Public site inputs must not contain symbolic links: ${publicSymlinks.join(", ")}`);
}

const missingFiles = publicFiles.filter((relativePath) => {
  try {
    return !fs.lstatSync(path.join(root, relativePath)).isFile();
  } catch (error) {
    if (error?.code === "ENOENT") return true;
    throw error;
  }
});
if (missingFiles.length) {
  throw new Error(`Missing public site entries: ${missingFiles.join(", ")}`);
}

fs.rmSync(dist, {recursive: true, force: true});
fs.mkdirSync(dist, {recursive: true});

let copiedCount = 0;
for (const relativePath of publicFiles) {
  const target = path.join(dist, relativePath);
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.copyFileSync(path.join(root, relativePath), target);
  copiedCount += 1;
}

console.log(`Copied ${copiedCount} exact public files to dist/.`);
