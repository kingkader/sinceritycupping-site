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

test("a turning Android phone looks through the header to the page, and the header still catches every finger beside one narrow slot", () => {
  const rule = css.match(/@supports not \(-webkit-touch-callout:none\)\{@media \(pointer:coarse\)\{([\s\S]*?)\n\}\}/)?.[1];
  assert.ok(rule, "only for touch screens, and not on an iPhone, which keeps the middle of the screen by itself");
  assert.equal(css.replace(rule, "").match(/\.top[^{},]*\{[^}]*pointer-events/), null, "nowhere else does the header let a finger through");
  const who = (value) => [...rule.matchAll(/([^{}]+)\{pointer-events:(none|auto)\}/g)].filter((match) => match[2] === value).flatMap((match) => match[1].trim().split(",")).sort();
  assert.deepEqual(who("none"), [".js .top", ".run .stage"], "Chrome looks through the header, and through the picture of the film to the film as a whole");
  assert.deepEqual(who("auto"), [".js .top::after", ".js .top>*", ".run .hero:not(.off)"], "buttons and links keep working, and the rest of the header catches a finger");
  assert.match(rule, /\.js \.top::after\{content:"";position:absolute;inset:0;z-index:-1;clip-path/, "what catches the finger lies behind the buttons");
  const length = (text, whole) => [...text.replace(/^calc\(|\)$/g, "").matchAll(/(-)?\s*([\d.]+)(%?)/g)].reduce((sum, [, minus, number, share]) => sum + (minus ? -1 : 1) * number * (share ? whole / 100 : 1), 0);
  const corners = rule.match(/clip-path:polygon\((.*)\)\}/)[1].split(",").map((corner) => corner.match(/calc\([^)]*\)|\S+/g));
  /** Does the header stand at this point? */
  const caught = (x, y, width, height) => corners.map(([across, down]) => [length(across, width), length(down, height)])
    .reduce((inside, [ax, ay], n, all) => { const [bx, by] = all[(n || all.length) - 1]; return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !inside : inside; }, false);
  for (const width of [320, 344, 353, 360, 375, 390, 393, 412, 430, 600, 667, 740, 768, 800, 844, 851, 915, 932, 1024, 1280]) {
    const middle = Math.floor(width * .5), further = middle + Math.floor(width * .1);
    assert.equal(caught(middle, 0, width, 76), false, `${width}px wide: the middle of the top edge`);
    for (let y = 30; y < 76; y++) assert.equal(caught(further, y, width, 76), false, `${width}px wide: a tenth further right, and ${y}px down`);
    for (const x of [1, .2 * width, .4 * width, middle, .59 * width - 1, .61 * width + 1, .8 * width, width - 1]) for (const y of [1.5, 20, 40, 60, 75]) assert.equal(caught(x, y, width, 76), true, `${width}px wide: a finger at ${x}, ${y}`);
    for (const y of [1.5, 20, 27]) assert.equal(caught(further, y, width, 76), true, `${width}px wide: a finger above the slot, ${y}px down`);
  }
});
