// What someone with bigger letters, or with the contrast colours of Windows, must still get.
// Letters set bigger in the browser make every rem bigger, so a phone then counts as a narrower screen: 390px is 12.2rem at 200%.
import assert from "node:assert/strict";
import test from "node:test";
import {read} from "./helpers.mjs";

/** ":is(.hours,.dates) td" is two selectors in one. */
const spread = (one) => { const both = /:is\(([^()]*)\)/.exec(one); return both ? both[1].split(",").flatMap((part) => spread(one.replace(both[0], part.trim()))) : [one]; };
/** The blocks that are not read: anything about more than width. The first test makes sure that they do not touch what is checked here. */
const unread = [];
/** Every rule of the style file in order, with the widths in rem it holds for. */
const rules = (function collect(css, from = 0, to = Infinity) {
  const found = [];
  for (let i = 0; i < css.length;) {
    const open = css.indexOf("{", i);
    if (open < 0) break;
    let depth = 1, end = open + 1;
    for (; depth && end < css.length; end += 1) depth += {"{": 1, "}": -1}[css[end]] ?? 0;
    const head = css.slice(i, open).trim().split(";").at(-1).trim(), body = css.slice(open + 1, end - 1);
    const widths = /^@media ((?:\((?:min|max)-width:[\d.]+rem\)(?: and )?)+)$/.exec(head);
    if (widths) {
      const limit = (side) => [...widths[1].matchAll(new RegExp(`${side}-width:([\\d.]+)rem`, "g"))].map((match) => Number(match[1]));
      found.push(...collect(body, Math.max(from, ...limit("min")), Math.min(to, ...limit("max"))));
    } else if (!head.startsWith("@")) found.push({selectors: head.split(/,(?![^(]*\))/).flatMap((one) => spread(one.trim())), body, from, to});
    else if (/^@(?:media|supports|container|layer)/.test(head) && head !== "@media print") unread.push(...collect(body).map((rule) => ({...rule, head})));
    i = end;
  }
  return found;
})(read("assets/css/style.css").replace(/\/\*[\s\S]*?\*\//g, ""));

/** The last value the style file gives a property of this exact selector on a screen this many rem wide. */
const styled = (selector, property, width) => rules
  .filter((rule) => rule.selectors.includes(selector) && width >= rule.from && width <= rule.to)
  .flatMap((rule) => [...rule.body.matchAll(/(?:^|;)\s*([\w-]+):([^;]+)/g)])
  .filter(([, name]) => name === property || (property === "font-size" && name === "font"))
  .at(-1)?.[2];

const PHONES = [320, 360, 375, 390, 412, 430];
const rem = (pixels, percent) => pixels / (16 * percent / 100);
const LIMITED = [[".brand", "font-size"], [".menu-btn", "font-size"], [".lines", "width"], [".disc", "width"], [".disc", "height"], [".reach b", "font-size"],
  [".one h2", "font-size"], [".row h2", "font-size"], [".prose h2", "font-size"], [".guides h2", "font-size"], [".skyline h2", "font-size"], [".who b", "font-size"], [".sign+h2", "font-size"]];
/** What gives way at twice the size on the narrowest phones, so that long words and dates still fit. */
const NARROWEST = [
  ...[".nb", ".menu a", ".proof a", ".moons time", 'a[href^="tel:"]'].map((selector) => [selector, "white-space", "normal"]),
  ...[".foot-in", ".list.two", ".prose ul"].map((selector) => [selector, "grid-template-columns", "minmax(0,1fr)"]),
  [".list li", "padding-left", "0"], [".list li::before", "display", "none"], [".reach .ico", "width", "1rem"], [".reach .ico", "height", "1rem"], ["summary", "gap", ".6rem"],
];
const HOURS = [[".hours td", "white-space"], [".hours td", "display"], [".hours th", "display"], [".hours thead", "position"]];

test("the style file is read whole, with its phone rules", () => {
  assert.ok(rules.length > 300, `only ${rules.length} rules were found`);
  assert.equal(styled(".hours td", "white-space", 40), "nowrap");
  assert.match(styled(".reach b", "font-size", 40), /^340 clamp\(1\.6rem,/, "a font that is set in one go counts as a size too");
});

test("nothing else in the style file can win over the values that are checked here", () => {
  assert.ok(unread.length > 20, "the blocks about the shape of the screen were found");
  const sets = ({body}, property) => new RegExp(`(?:^|;)\\s*(?:${property}${property === "font-size" ? "|font" : property.startsWith("padding") ? "|padding" : property.startsWith("margin") ? "|margin" : ""}):`).test(body);
  for (const [selector, property] of [...LIMITED, ...NARROWEST, ...HOURS]) {
    const same = (one) => one === selector || (one.endsWith(selector) && /[\s>+~)]$/.test(one.slice(0, -selector.length)));
    for (const rule of unread) assert.ok(!(rule.selectors.some(same) && sets(rule, property)), `${rule.head} changes ${property} of ${selector}, and the tests do not read that block`);
    for (const rule of rules) {
      assert.ok(!(rule.selectors.some((one) => one !== selector && same(one)) && sets(rule, property)), `"${rule.selectors}" also sets ${property} and is stronger than "${selector}"`);
      assert.ok(!(rule.selectors.some(same) && sets(rule, property) && rule.body.includes("!important")), `"${rule.selectors}": !important wins over every later rule`);
    }
  }
});

test("somewhat bigger letters: the name, the Menu button and the phone number are not held back while there is room for them", () => {
  for (const pixels of PHONES) for (const percent of [100, 112, 125]) for (const [selector, property] of LIMITED) {
    assert.doesNotMatch(styled(selector, property, rem(pixels, percent)) ?? "", /min\([^)]*vw/, `${selector} on a ${pixels}px phone at ${percent}%: held back while there is room`);
  }
});

test("at twice the size they stop at the width of the screen, so nothing slides sideways", () => {
  for (const pixels of PHONES) for (const [selector, property] of LIMITED) {
    assert.match(styled(selector, property, rem(pixels, 200)) ?? "", /^min\([\d.]+rem,[\d.]+vw\)$/, `${selector} on a ${pixels}px phone at 200%`);
  }
  for (const pixels of [320, 360, 375]) for (const [selector, property, value] of NARROWEST) {
    assert.equal(styled(selector, property, rem(pixels, 200)), value, `${selector} on a ${pixels}px phone at 200%: a word or a line that cannot break is cut, or wider than the screen`);
    assert.notEqual(styled(selector, property, rem(390, 125)), value, `${selector}: only then`);
  }
  // On the narrowest of these phones a name fills the button of its person, and the button fills the screen.
  assert.deepEqual(rules.filter(({selectors, body}) => selectors.some((one) => /^(?:\.one )?\.btn$/.test(one)) && /(?:^|;)\s*margin/.test(body)), [], "a margin beside the button on the team page would push it past the edge");
});

test("opening hours are never cut in two: they stand beside their day, or whole under it", () => {
  for (let width = 9; width <= 100; width += .1) {
    assert.equal(styled(".hours td", "white-space", width), "nowrap", `${width.toFixed(1)}rem`);
    assert.equal(styled(".hours thead", "position", width), width <= 15.9 ? "absolute" : undefined, `${width.toFixed(1)}rem: once they stand under each other, the words "Day" and "Open" above them are only read aloud`);
    for (const selector of [".hours td", ".hours th"]) assert.equal(styled(selector, "display", width), width <= 15.9 ? "block" : undefined, `${selector} at ${width.toFixed(1)}rem`);
  }
});

test("the open menu shows one clean cross, also in the contrast colours of Windows", () => {
  // Windows paints every border there is, also a see-through one. So the two lines of the closed menu must have no border at all once it is open.
  assert.equal(styled(".lines", "border-block", 20), "1.5px solid currentColor");
  assert.equal(styled("[aria-expanded=true] .lines", "border-block", 20), "0");
  const open = rules.filter(({selectors}) => selectors.includes("[aria-expanded=true] .lines")).flatMap(({body}) => body.match(/border[\w-]*:[^;]+/g) ?? []);
  assert.deepEqual(open, ["border-block:0"], "no other border may come back in the open menu");
  assert.equal(styled("[aria-expanded=true] .lines::before", "border-top", 20), "1.5px solid currentColor", "the cross itself is made of borders, so Windows paints it too");
  assert.deepEqual(["::before", "::after"].map((line) => styled(`[aria-expanded=true] .lines${line}`, "transform", 20)), ["rotate(45deg)", "rotate(-45deg)"]);
});
