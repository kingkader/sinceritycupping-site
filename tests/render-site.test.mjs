import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {everyPage, mainOf, page, pageFiles, read, root} from "./helpers.mjs";

const made = [...pageFiles, "sitemap.xml", "sunnah-days.ics", "llms.txt", "llms-full.txt"].sort();

function filesUnder(directory, prefix = "") {
  return fs.readdirSync(directory, {withFileTypes: true}).flatMap((entry) => {
    const relativePath = path.posix.join(prefix, entry.name);
    return entry.isDirectory() ? filesUnder(path.join(directory, entry.name), relativePath) : [relativePath];
  });
}

test("the committed pages are exactly what site/ and data/ produce, so nobody can edit a page by hand and lose it", (t) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "sincerity-render-"));
  t.after(() => fs.rmSync(folder, {recursive: true, force: true}));
  execFileSync(process.execPath, [path.join(root, "scripts", "render-site.mjs"), folder], {cwd: os.tmpdir(), encoding: "utf8"});

  assert.deepEqual(filesUnder(folder).sort(), made, "the renderer writes only the pages and four files for machines");
  for (const file of made) {
    assert.equal(read(file), fs.readFileSync(path.join(folder, file), "utf8"), `${file} is out of date: run "npm run render" and commit the result`);
  }
});

test("the renderer only writes files: it never publishes, downloads or runs anything", () => {
  for (const file of ["scripts/render-site.mjs", ...fs.readdirSync(path.join(root, "site/lib")).filter((name) => name.endsWith(".mjs")).map((name) => `site/lib/${name}`), ...fs.readdirSync(path.join(root, "site/pages")).map((name) => `site/pages/${name}`)]) {
    assert.doesNotMatch(read(file), /child_process|\bfetch\(|node:https?|wrangler|pages deploy/i, `${file} reaches outside the project`);
  }
  assert.doesNotMatch(read("package.json"), /"(?:post|pre)(?:install|test|build)"/, "nothing runs by itself");
});

test("a number and its word, a name in two parts, a postcode, the hours and a phone number stay on one line, and machines still read plain spaces", () => {
  const never = "\u00a0";
  for (const {file, source} of everyPage()) {
    const main = mainOf(source), words = main.replace(/<[^>]*>/g, "\n"), tags = main.match(/<[^>]*>/g).join("\n");
    assert.doesNotMatch(words, /\b\d+ (?:minutes|hours|days|cups|reviews)\b|\bAb[ui] [A-Z]/, `${file}: these words can still split over two lines`);
    assert.ok(!tags.includes(never), `${file}: a tag or a link holds a space that never breaks`);
    assert.ok(!source.replace(main, "").includes(never), `${file}: the title, the description or the facts for machines hold a space that never breaks`);
    const loose = source.slice(source.indexOf("<body")).replace(/<span class="nb">[^<]*<\/span>/g, "").replace(/<[^>]*>/g, "\n");
    assert.doesNotMatch(loose, /\b[A-Z]{1,2}\d{1,2} \d[A-Z]{2}\b|\w \d\d:\d\d–\d\d:\d\d/, `${file}: a postcode or the opening hours can split over two lines`);
  }
  assert.ok(mainOf(page("/mens-hijama/")).includes(`40${never}minutes`) && mainOf(page("/about/")).includes(`Abu${never}Layla`));
  for (const file of ["llms.txt", "llms-full.txt", "sitemap.xml", "sunnah-days.ics"]) assert.ok(!read(file).includes(never), file);
  assert.match(read("assets/css/style.css"), /\.nb,a\[href\^="tel:"\]\{white-space:nowrap\}/);
});
