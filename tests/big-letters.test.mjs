// What someone with bigger letters, or with the contrast colours of Windows, must still get.
// Letters set bigger in the browser make every rem bigger, so a phone then counts as a narrower screen: 390px is 12.2rem at 200%.
import assert from "node:assert/strict";
import test from "node:test";
import {read} from "./helpers.mjs";

/** Every rule of the style file in order, with the widths in rem it holds for. Blocks about anything but width are left out. */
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
    } else if (!head.startsWith("@")) found.push({selectors: head.split(/,(?![^(]*\))/).map((one) => one.trim()), body, from, to});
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
const LIMITED = [[".brand", "font-size"], [".menu-btn", "font-size"], [".disc", "width"], [".disc", "height"], [".reach b", "font-size"]];

test("the style file is read whole, with its phone rules", () => {
  assert.ok(rules.length > 300, `only ${rules.length} rules were found`);
  assert.equal(styled(".hours td", "white-space", 40), "nowrap");
  assert.match(styled(".reach b", "font-size", 40), /^340 clamp\(1\.6rem,/, "a font that is set in one go counts as a size too");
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
  for (const pixels of [320, 360, 375]) {
    for (const selector of [".nb", ".menu a", ".proof a", '.moons time', 'a[href^="tel:"]']) assert.equal(styled(selector, "white-space", rem(pixels, 200)), "normal", `${selector} on a ${pixels}px phone at 200%: a line that cannot break is wider than the screen`);
    for (const selector of [".foot-in", ".list.two", ".prose ul"]) assert.equal(styled(selector, "grid-template-columns", rem(pixels, 200)), "minmax(0,1fr)", `${selector} on a ${pixels}px phone at 200%`);
  }
});

test("opening hours are never cut in two: they stand beside their day, or whole under it", () => {
  for (let width = 9; width <= 100; width += .1) {
    assert.equal(styled(".hours td", "white-space", width), "nowrap", `${width.toFixed(1)}rem`);
    assert.equal(styled(".hours td", "display", width), width <= 15.9 ? "block" : undefined, `${width.toFixed(1)}rem`);
  }
});

test("the open menu shows one clean cross, also in the contrast colours of Windows", () => {
  // Windows paints every border there is, also a see-through one. So the two lines of the closed menu must have no border at all once it is open.
  assert.equal(styled(".lines", "border-block", 20), "1.5px solid currentColor");
  assert.equal(styled("[aria-expanded=true] .lines", "border-block", 20), "0");
  assert.equal(styled("[aria-expanded=true] .lines", "border-color", 20), undefined);
  assert.equal(styled("[aria-expanded=true] .lines::before", "border-top", 20), "1.5px solid currentColor", "the cross itself is made of borders, so Windows paints it too");
  assert.deepEqual(["::before", "::after"].map((line) => styled(`[aria-expanded=true] .lines${line}`, "transform", 20)), ["rotate(45deg)", "rotate(-45deg)"]);
});
