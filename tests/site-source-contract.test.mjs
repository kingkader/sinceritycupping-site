import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {everyPage, read, root} from "./helpers.mjs";

const remoteFonts = /fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit|fonts\.bunny/;
const css = read("assets/css/style.css");
const scripts = ["assets/js/site.js", "assets/js/film.js"];
const version = (file) => crypto.createHash("sha256").update(fs.readFileSync(path.join(root, file))).digest("hex").slice(0, 12);

test("all production HTML uses content-addressed CSS and JavaScript cache keys", () => {
  for (const {file, source} of everyPage()) {
    const expected = ["assets/css/style.css", "assets/js/site.js", ...(file === "index.html" ? ["assets/js/film.js"] : [])];
    const used = [...source.matchAll(/(?:href|src)="\/(assets\/(?:css|js)\/[^"?]+)(?:\?v=([^"]*))?"/g)].map((match) => [match[1], match[2]]);
    assert.deepEqual(used, expected.map((asset) => [asset, version(asset)]), `stale or missing cache key in ${file}`);
  }
});

test("all production HTML and styles use our own copies of the fonts, and nothing from another site", () => {
  assert.equal(everyPage().length, 17);
  for (const {file, source} of everyPage()) {
    assert.doesNotMatch(source, remoteFonts, `remote font request in ${file}`);
    const loaded = [...source.matchAll(/<(?:script|img|source|iframe|video|audio)\b[^>]*\b(?:src|srcset)="([^"]+)"/gi), ...source.matchAll(/<link\b[^>]*\brel="(?:stylesheet|preload|icon|apple-touch-icon)"[^>]*\bhref="([^"]+)"/gi)].map((match) => match[1]);
    for (const address of loaded) assert.match(address, /^\/(?!\/)/, `${file} loads something from another site: ${address}`);
  }
  assert.doesNotMatch(css, /@import|url\("?(?:https?:)?\/\//i);
  for (const [, address] of css.matchAll(/url\("([^"]+)"\)/g)) assert.ok(fs.existsSync(path.join(root, address.slice(1))), `missing ${address}`);
  for (const script of scripts) assert.doesNotMatch(read(script), /https?:\/\/|\bfetch\(|XMLHttpRequest|sendBeacon|document\.cookie|localStorage|sessionStorage/, `${script} talks to another site or stores something`);
});

test("retired article renderer tombstone contains no remote font dependency", () => {
  assert.doesNotMatch(read("scripts/generate-articles.mjs"), remoteFonts);
});

test("nothing readable is faded out unless the script that brings it back is running", () => {
  const hidden = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, , body]) => /(?:^|;)\s*(?:opacity\s*:\s*0(?![.\d])|visibility\s*:\s*hidden)/.test(body)).flatMap(([, selectors]) => selectors.trim().split(","));
  assert.ok(hidden.length >= 3);
  for (const selector of hidden) assert.match(selector.trim(), /^(?:\.run |\.js \.menu$)/, `${selector.trim()} hides words without JavaScript`);
});

test("brand home links derive their accessible names from their visible text", () => {
  for (const {file, source} of everyPage()) {
    const brand = source.match(/<a class="brand"[^>]*>[\s\S]*?<\/a>/)?.[0];
    assert.ok(brand, `${file}: no brand link`);
    assert.doesNotMatch(brand, /aria-label=/i, `redundant brand-link label in ${file}`);
    assert.match(brand, /href="\/"[\s\S]*alt=""[\s\S]*Sincerity Cupping/);
  }
});

// The header has to know what lies behind it, so look() measures that. It may only do so from a browser frame, never straight away while the page opens
// (tests/site-works.test.mjs runs the script and counts). The menu may ask for one style, and only while it is open and the window changes size.
test("the script every page runs never forces the browser to measure the page while it opens", () => {
  const script = read("assets/js/site.js").replace(/^\s*\/\/.*$/gm, "");
  assert.doesNotMatch(script, /\b(?:offsetTop|offsetHeight|clientHeight|scrollHeight|innerHeight)\b/);
  const look = script.match(/var look = function \(\) \{[\s\S]*?\n {2}\};/)?.[0] ?? "";
  assert.ok(look.includes("getBoundingClientRect"));
  assert.doesNotMatch(script.replace(look, ""), /getBoundingClientRect/, "measuring outside look()");
  assert.deepEqual(script.replace(look, "").match(/[^;{]*\blook\b[^;}]*/g).map((use) => use.trim()), ["requestAnimationFrame(look)"], "look() may only run from a browser frame");
  assert.deepEqual(script.match(/.*getComputedStyle.*/g).map((use) => use.trim()), ['window.addEventListener("resize", function () { if (isOpen() && getComputedStyle(button).display === "none") setMenu(false); });']);
});

test("each page keeps one inline script, and it only tells the styles that JavaScript works; the home page has one more, which gives a returning reader the long page at once", () => {
  const js = 'document.documentElement.classList.add("js")';
  const long = 'try{if(history.state.film==="play")document.documentElement.classList.add("long")}catch(e){}addEventListener("load",function(){document.documentElement.classList.remove("long")})';
  for (const {file, source} of everyPage()) {
    const inline = [...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
    assert.deepEqual(inline, file === "index.html" ? [js, long] : [js], file);
    assert.doesNotMatch(source, /\son[a-z]+="|href="javascript:/i, `${file}: inline handler`);
  }
});
