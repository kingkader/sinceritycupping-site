import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {anchors, attribute, data, everyPage, headingOf, page, read, root, shellOf, titleOf, visibleText} from "./helpers.mjs";

const home = page("/");
const css = read("assets/css/style.css");
const film = read("assets/js/film.js");
const business = data("business");

const section = (id, element = "div") => {
  const start = home.search(new RegExp(`<${element}\\b[^>]*\\bid="${id}"`));
  assert.ok(start >= 0, `missing #${id}`);
  let depth = 0;
  for (const match of home.slice(start).matchAll(new RegExp(`<(/?)${element}\\b`, "g"))) {
    depth += match[1] ? -1 : 1;
    if (!depth) return home.slice(start, start + match.index);
  }
  return assert.fail(`#${id} never closes`);
};
const serviceIds = (markup) => new Set([...markup.matchAll(/oiid=sv%3A(\d+)/g)].map((match) => match[1]));
const staffIds = (markup) => new Set([...markup.matchAll(/eid=(\d+)/g)].map((match) => match[1]));

// The colour names in the stylesheet, and the contrast between any two of them (WCAG 2).
const tokens = Object.fromEntries([...css.matchAll(/--([a-z0-9-]+):(#[0-9a-f]{6})\b/gi)].map(([, name, value]) => [name, value]).reverse());
const luminance = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (light + 0.05) / (dark + 0.05); };

test("the home page says what it is, where it is and what it costs before anything else", () => {
  assert.match(headingOf(home), /Hijama \(wet cupping\) in Streatham, South London$/);
  assert.match(titleOf(home), /Hijama & Cupping Therapy in Streatham, London \| From £45/);
  const hero = home.match(/<div class="hero">[\s\S]*?<\/div>\s*<\/div>/)?.[0];
  assert.deepEqual(anchors(hero).filter(({tag}) => /class="btn"/.test(tag)).map(({text, href}) => [text, href]), [
    ["Book for women £45 · 45 minutes", business.femaleBookingUrl],
    ["Book for men £45 · 40 minutes", business.maleBookingUrl],
  ]);
  assert.match(visibleText(home), /Do I need to be Muslim\? No\. People of every faith and background are welcome\./);
});

test("the booking section sends women and men to their own services and their own people", () => {
  assert.match(home, /<section class="day first" id="book"/);
  const book = section("book", "section");
  assert.match(visibleText(book), /^Women see women\. Men see men\. See times for women £45 · up to 10 cups See times for men £45 · up to 10 cups Or choose who you see /);
  assert.deepEqual(anchors(book.match(/<div class="quick">[\s\S]*?<\/div>/)[0]).map(({href}) => href), [business.femaleBookingUrl, business.maleBookingUrl], "the two quick buttons");
  assert.deepEqual(anchors(book.match(/<div class="cost both">[\s\S]*?<\/div>/)[0]).map(({text, href}) => [text, href]), [
    ["£45 Up to 10 cups 45 minutes for women, 40 for men", "/services/"],
    ["£80 Full body cupping 90 minutes for women, 80 for men", "/full-body-cupping/"],
  ]);
  const people = (audience) => new Set(business.practitioners.filter((person) => person.servesAudience === audience).map(({freshaId}) => freshaId));
  for (const [id, services, audience] of [["book-women", ["15058937"], "Women"], ["book-men", ["14524918"], "Men"]]) {
    const side = section(id);
    assert.deepEqual(serviceIds(side), new Set(services), `${id}: wrong service`);
    assert.deepEqual(staffIds(side), people(audience), `${id}: wrong person`);
    assert.match(visibleText(side), new RegExp(`^${audience} See times with `));
  }
});

test("the page warns that the next screen carries another name", () => {
  assert.match(visibleText(section("book", "section")), /Next you see live times on Fresha\. The page says Sincerity Ruqyah Centre\. That is us, at the same address\./);
});

test("generic homepage booking controls route through the selector", () => {
  for (const [name, region] of Object.entries(shellOf(home))) {
    const links = anchors(region).filter(({text}) => /^Book$/i.test(text));
    if (name !== "footer") assert.ok(links.length > 0, `missing Book in ${name}`);
    for (const {href} of links) assert.equal(href, "/#book");
    assert.equal(serviceIds(region).size, 0, `${name} points at one service`);
  }
});

test("homepage keeps claims about people and place to what is proven", () => {
  // One person's own years are facts the owner gave (11 Nov 2026). Adding them together stays banned.
  assert.doesNotMatch(home, /\b(?:combined|together|between (?:the|both|all) (?:four )?practitioners?)\b[^.!?]{0,80}\b(?:\d{2,}\+?|twenty|thirty|forty|fifty|sixty)\s+years?\b/i);
  assert.doesNotMatch(home, /\b(?:female|women|woman|male|men|man)[ -]only\s+(?:environment|setting|clinic|room|space|premises)\b/i);
  assert.doesNotMatch(home, /\b(?:environment|setting|clinic|room|space|premises)\s+(?:is\s+)?(?:reserved\s+)?(?:exclusively|only)\s+for\s+(?:women|men|female|male)\b/i);
  assert.doesNotMatch(home, /fonts\.googleapis\.com|fonts\.gstatic\.com|Tirmidhi 2051|clinical standard/i);
});

test("every pair of text and background colours is easy to read", () => {
  const pairs = [
    ["ink", "day"], ["ink", "haze"], ["ink", "floor"], ["ink", "kit-top"], ["ink", "moon"], ["ink-2", "day"], ["ink-2", "haze"], ["link", "day"], ["link", "haze"],
    ["moon", "night"], ["moon-2", "night"], ["moon", "evening"], ["moon-2", "evening"], ["day", "ink"], ["day", "night"],
    // Every button: dark words on gold. And the end of every page: dark words on the morning sky, down to the last line of the footer.
    ["ink", "sun"], ["ink", "sun-2"], ["ink", "rise-top"], ["ink", "rise-end"], ["ink", "foot"], ["ink-3", "foot"],
  ];
  for (const [text, ground] of pairs) {
    assert.ok(tokens[text] && tokens[ground], `missing colour ${text} or ${ground}`);
    const ratio = contrast(tokens[text], tokens[ground]);
    assert.ok(ratio >= 4.5, `${text} on ${ground} is only ${ratio.toFixed(2)} to 1`);
  }
});

test("on the pages that pass from night to morning, words only sit on colours they can be read on", () => {
  let bands = 0;
  for (const {file, source} of everyPage()) {
    for (const [, kind, gradient] of source.matchAll(/<li class="(dark|pale)(?: turn)?" data-sky="(?:night|day)" data-tint="#[0-9a-f]{6}" style="background-image:linear-gradient\(([^"]+)\)"/g)) {
      // The colour next to the turn is a strip of 5rem or more without words.
      const colours = [...gradient.matchAll(/#[0-9a-f]{6}/gi)].map(([hex]) => hex);
      const readable = colours.length === 2 ? colours : kind === "dark" ? colours.slice(0, 2) : colours.slice(1);
      for (const ground of readable) {
        for (const text of kind === "dark" ? ["#eef0ff", tokens.moon] : [tokens.ink]) assert.ok(contrast(text, ground) >= 4.5, `${file}: ${text} on ${ground} is ${contrast(text, ground).toFixed(2)} to 1`);
      }
      bands += 1;
    }
  }
  assert.equal(bands, 9);
});

test("the menu works without JavaScript, and only folds away when the script is there to open it", () => {
  assert.doesNotMatch(css, /(?:^|[{},]\s*)\.menu\{[^}]*(?:display:none|visibility:hidden|opacity:0)/m, "the menu is hidden without JavaScript");
  assert.match(css, /\.js \.menu\{[^}]*visibility:hidden/);
  assert.match(css, /\.js \.menu\.open\{[^}]*visibility:visible/);
  assert.match(css, /html:not\(\.js\) \.menu-btn\{display:none\}/);
  assert.match(css, /html:not\(\.js\) \.top\{height:auto;flex-wrap:wrap/);
  assert.match(home, /<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu"><span class="lines" aria-hidden="true"><\/span><span class="word">Menu<\/span><\/button>/);
  assert.match(home, /<nav class="menu" id="menu" aria-label="Main">/);
});

test("homepage footer links accessibility help to the right place on Find us", () => {
  assert.ok(anchors(shellOf(home).footer).some(({text, href}) => text === "Accessibility help" && href === "/contact/#accessibility"));
});

test("every homepage image declares alt text and intrinsic dimensions", () => {
  const images = [...home.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
  assert.ok(images.length >= 10);
  for (const image of images) {
    assert.match(image, /\balt="[^"]*"/i, `missing alt: ${image}`);
    assert.match(image, /\bwidth="\d+"/i, `missing width: ${image}`);
    assert.match(image, /\bheight="\d+"/i, `missing height: ${image}`);
  }
});

test("the first picture has its own shape for phones, loads first and never waits for the script", () => {
  const picture = home.match(/<picture class="still">[\s\S]*?<\/picture>/)?.[0];
  assert.ok(picture, "missing first picture");
  for (const name of ["night-tall.avif", "night-tall.webp", "night-wide.avif"]) assert.ok(picture.includes(`srcset="/assets/img/${name}"`), `missing ${name}`);
  assert.equal((picture.match(/media="\(max-aspect-ratio: 1\/1\)"/g) ?? []).length, 2);
  const image = picture.match(/<img\b[^>]*>/)[0];
  assert.equal(attribute(image, "src"), "/assets/img/night-wide.webp");
  assert.match(image, /fetchpriority="high"/);
  assert.doesNotMatch(image, /loading="lazy"/);
  assert.doesNotMatch(home, /<link rel="preload"[^>]*as="image"/, "the browser picks one picture by itself; a preload would fetch a second");
});

test("every film frame exists, and the first screen stays light", () => {
  for (const [kind, count] of [["wide", 55], ["tall", 47]]) {
    assert.match(film, new RegExp(`${kind}: \\{n: ${count},`), `${kind}: the script expects another number of frames`);
    const names = fs.readdirSync(path.join(root, "assets/img/reel")).filter((name) => name.startsWith(kind)).sort();
    assert.deepEqual(names, Array.from({length: count}, (_, i) => `${kind}-${String(i).padStart(2, "0")}.avif`));
    const sizes = names.map((name) => fs.statSync(path.join(root, "assets/img/reel", name)).size);
    assert.ok(Math.min(...sizes) > 1000, `${kind}: empty frame`);
    assert.ok(sizes.reduce((sum, size) => sum + size, 0) < 1.1e6, `${kind}: the film is too heavy`);
  }
  for (const name of ["night-wide.avif", "night-tall.avif"]) assert.ok(fs.statSync(path.join(root, "assets/img", name)).size < 60_000, `${name} is too heavy for a first picture`);
});

test("the film respects people who want less motion or less data, and everyone else can still read the steps", () => {
  assert.match(film, /matchMedia\("\(prefers-reduced-motion: reduce\)"\)\.matches \|\| net\.saveData \|\| \/2g\/\.test/);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)/);
  const steps = home.match(/<ol class="acts"[\s\S]*?<\/ol>/)?.[0];
  assert.deepEqual([...steps.matchAll(/<h2>([^<]+)<\/h2>/g)].map((match) => match[1]), ["First, we talk.", "Then the cups go on.", "Then a small amount of blood.", "Cleaned, covered, done."]);
  for (const frame of ["00", "11", "14", "27"]) assert.ok(steps.includes(`/assets/img/act-${frame}.webp`), `no still picture for step ${frame}`);
});

test("first free days stay hidden until the visitor's own date proves them true", () => {
  const script = read("assets/js/site.js");
  const {firstFree, checked} = data("availability");
  const shown = [...home.matchAll(/<span class="free" data-free="([^"]+)" data-checked="([^"]+)" data-by="([^"]+)" hidden><\/span>/g)].map(([, date, on, by]) => [date, on, by]);
  assert.equal((home.match(/class="free"/g) ?? []).length, shown.length, "a free day is visible without a check");
  assert.deepEqual(new Set(shown.map(([date]) => date)), new Set(Object.values(firstFree)));
  assert.ok(shown.every(([, on]) => on === checked));
  // On the day itself it goes an hour before the clinic closes. The weekend closes later than the week.
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], closes = Object.fromEntries(data("business").openingHours.map((row) => [row.day, row.closes]));
  const minutes = (time) => time.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);
  for (const [date, , by] of shown) assert.equal(minutes(by), minutes(closes[days[new Date(`${date}T12:00:00Z`).getUTCDay()]]) - 60, date);
  assert.match(script, /el\.dataset\.free >= today && age >= 0 && age < 3/, "a free day may be shown for three days after it was read, no longer");
  assert.match(script, /if \(!next\) \{ box\.hidden = true; return; \}/, "when the list of sunnah days runs out, old dates must go");
});
