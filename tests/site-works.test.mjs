// Runs the two scripts of the site in a small stand-in for a browser, and checks what a visitor needs before paying.
// The other tests read words and files. These ones notice when a menu no longer opens or an old date stays on the page.
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import {anchors, data, mainOf, page, pageFiles, read, root, visibleText} from "./helpers.mjs";

/** One element: attributes, classes, listeners and a place on the screen. */
const element = ({attributes = {}, dataset = {}, ...more} = {}) => {
  const classes = new Set(), heard = {};
  const el = {
    dataset, hidden: false, inert: false, textContent: "", dateTime: "", focused: 0, measured: 0, box: {top: 0, bottom: 0},
    style: {setProperty(name, value) { this[name] = value; }, removeProperty(name) { delete this[name]; }},
    setAttribute: (name, value) => { attributes[name] = String(value); },
    getAttribute: (name) => attributes[name] ?? null,
    hasAttribute: (name) => name in attributes,
    removeAttribute: (name) => { delete attributes[name]; },
    addEventListener: (type, run) => { (heard[type] ??= []).push(run); },
    fire: (type, event = {}) => { for (const run of heard[type] ?? []) run(event); },
    focus: () => { el.focused += 1; }, matches: () => false,
    getBoundingClientRect: () => { el.measured += 1; return el.box; },
    classList: {
      add: (name) => classes.add(name), remove: (...names) => names.forEach((name) => classes.delete(name)), contains: (name) => classes.has(name),
      toggle: (name, on = !classes.has(name)) => { if (on) classes.add(name); else classes.delete(name); return on; },
    },
    ...more,
  };
  return el;
};

/** Opens a page with site.js on a chosen day. `one` and `all` answer querySelector and querySelectorAll. */
const visit = ({one = {}, all = {}, skies = [], day = "2026-12-22", html = element()} = {}) => {
  const keys = element(), view = element(), frames = [], timers = new Map(), watched = [], win = {addEventListener: view.addEventListener, scrollY: 0, ResizeObserver: true};
  let timer = 0;
  class Clock extends Date { constructor(...given) { super(...(given.length ? given : [`${day}T12:00:00`])); } }
  vm.runInNewContext(read("assets/js/site.js"), {
    document: {
      documentElement: html, addEventListener: keys.addEventListener,
      querySelector: (selector) => one[selector] ?? null,
      querySelectorAll: (selector) => (selector.startsWith("main >") ? skies : all[selector] ?? []),
    },
    window: win, getComputedStyle: () => ({display: "flex"}), requestAnimationFrame: (run) => frames.push(run), Date: Clock,
    setTimeout: (run) => { timers.set(timer += 1, run); return timer; }, clearTimeout: (id) => timers.delete(id),
    ResizeObserver: class { constructor(run) { watched.push(run); } observe() {} },
  });
  return {
    html, keys, view, win, frames, draw: () => frames.splice(0).forEach((run) => run()), watch: () => watched.forEach((run) => run()),
    wait: () => { const due = [...timers.values()]; timers.clear(); due.forEach((run) => run()); },
  };
};

/** A page that someone reads: a header, an opening and forty texts, with a picture before every sixth. The narrower the window, the higher the texts and the lower the pictures. With `film`, five screens of film come first. */
const paper = ({film: playing = false} = {}) => {
  const now = {wide: 390, high: 844, letters: 1, answer: 0, measured: 0}, moves = [];
  const text = () => Math.round(now.letters * 40000 / now.wide), opening = () => (playing ? 5 * now.high : 600), start = (n) => opening() + n * text() + Math.floor(n / 6) * Math.round(now.wide / 2) + (n > 14 ? now.answer : 0), long = () => start(40);
  const box = (from, high) => (now.measured += 1, {top: from - win.scrollY, bottom: from + high - win.scrollY, height: high});
  const film = element({getBoundingClientRect: () => box(0, 5 * now.high), contains: (part) => part === film, querySelector: () => film});
  const texts = Array.from({length: 40}, (_, n) => element({getBoundingClientRect: () => box(start(n), text()), contains: (part) => part === texts[n]}));
  // Texts 10 to 13 stand together in one item of a list, with a picture among them.
  const item = element({getBoundingClientRect: () => box(start(10), start(13) + text() - start(10)), contains: (part) => part === item || texts.indexOf(part) >= 10 && texts.indexOf(part) <= 13});
  // On a wide screen the heading of a section stays under the header while its texts go by.
  const heading = element({getBoundingClientRect: () => ({top: 104, bottom: 140, height: 36}), matches: (selector) => selector === ".row h2", contains: () => false});
  const live = (values) => Object.defineProperties(element(), Object.fromEntries(Object.entries(values).map(([name, get]) => [name, {get: () => (now.measured += 1, get())}])));
  const top = live({offsetHeight: () => Math.round(76 * now.letters)}), html = live({clientWidth: () => now.wide, scrollHeight: long});
  const {win, view, keys, draw, wait, watch} = visit({html, one: {".top": top, ...(playing && {"[data-film]": film})}, all: {"main h1, main h2, main h3, main p, main li, main dt, main dd, main tr, main summary, footer p, footer li": [heading, ...texts.slice(0, 10), item, ...texts.slice(10)]}});
  const put = (y) => { win.scrollY = Math.max(0, Math.min(long() - now.high, Math.round(y))); };
  Object.defineProperties(win, {innerWidth: {get: () => now.wide}, innerHeight: {get: () => now.high}});
  win.scrollBy = (across, down) => { moves.push(down); put(win.scrollY + down); };
  // A frame of a browser: first it says that the page has moved, then it draws.
  let said = 0;
  const frame = () => { if (win.scrollY !== said) { said = win.scrollY; view.fire("scroll"); } draw(); };
  return {
    /** What a browser does by itself while a page opens: it reports the size of the header once, and draws. */
    open() { watch(); frame(); wait(); frame(); return now.measured; },
    /** The page is loaded again: in its first frame the browser puts the reader back at `y`. */
    reload(y) { watch(); put(y); frame(); wait(); },
    zoom(scale) { win.visualViewport = {scale}; },
    now, moves, y: () => win.scrollY, at: (n) => texts[n].getBoundingClientRect().top, part: () => win.scrollY / (4 * now.high),
    /** The reader scrolls, and rests or not. */
    go(y, rest = true) { put(y); frame(); if (rest) wait(); },
    /** The first text that the header does not hide. */
    first: () => texts.findIndex((el) => el.getBoundingClientRect().bottom > top.offsetHeight + 4),
    /** The window gets another size, and the browser pushes the page by `push` of its own accord, right away or a frame later. */
    turn(wide, high, push = 0, later = 0) { Object.assign(now, {wide, high}); put(win.scrollY + push); view.fire("resize"); frame(); now.early = win.scrollY; if (later) { put(win.scrollY + later); watch(); } frame(); frame(); wait(); },
    letters(size) { now.letters = size; put(win.scrollY); watch(); frame(); frame(); wait(); },
    /** A phone's toolbar folds away or comes back. At the end of a scroll that can push the page a little. */
    toolbar(by, push = 0) { now.high += by; put(win.scrollY + push); view.fire("resize"); frame(); frame(); wait(); },
    answer(open) { now.answer = open ? 400 : 0; keys.fire("toggle"); frame(); },
  };
};

test("both scripts are free of spelling mistakes that would stop them", () => {
  for (const file of ["assets/js/site.js", "assets/js/film.js"]) {
    const result = spawnSync(process.execPath, ["--check", path.join(root, file)], {encoding: "utf8"});
    assert.equal(result.status, 0, `${file}: ${result.stderr}`);
  }
});

test("the phone menu opens, holds the page still behind it, and closes three ways", () => {
  const button = element({attributes: {"aria-expanded": "false"}}), menu = element(), behind = [element(), element(), element(), element()], word = element({textContent: "Menu"});
  const {html, keys} = visit({one: {".menu-btn": button, "#menu": menu, ".menu-btn .word": word}, all: {".skip, main, footer, .mobile-bar": behind}});
  const state = () => [word.textContent, button.getAttribute("aria-expanded"), menu.classList.contains("open"), html.classList.contains("menu-open"), ...behind.map(({inert}) => inert)];
  const open = ["Close", "true", true, true, true, true, true, true], closed = ["Menu", "false", false, false, false, false, false, false];
  button.fire("click");
  assert.deepEqual(state(), open, "a press opens it");
  menu.fire("click", {target: {closest: () => null}});
  assert.deepEqual(state(), open, "a press beside the links leaves it open");
  keys.fire("keydown", {key: "Escape"});
  assert.deepEqual(state(), closed, "Escape closes it");
  assert.equal(button.focused, 1, "and the keyboard goes back to the button");
  button.fire("click");
  menu.fire("click", {target: {closest: () => ({})}});
  assert.deepEqual(state(), closed, "following a link closes it");
  button.fire("click");
  button.fire("click");
  assert.deepEqual(state(), closed, "a second press closes it");
});

test("every page has the parts that the menu script works with, each of them once", () => {
  const parts = {"the skip link": /<a class="skip" href="#main">/g, "the main part": /<main id="main"/g, "the foot of the page": /<footer /g, "the phone bar": /<div class="mobile-bar/g, "the Menu button": /<button class="menu-btn"[^>]*aria-controls="menu">/g, "its word": /<span class="word">Menu<\/span>/g, "the menu": /<nav class="menu" id="menu"/g};
  for (const file of pageFiles) for (const [name, pattern] of Object.entries(parts)) assert.equal(read(file).match(pattern)?.length, 1, `${file}: ${name}`);
});

test("the header follows the sky behind it, and only measures the page inside a browser frame", () => {
  const top = element({dataset: {sky: "night", tint: "#060817"}});
  const opening = element({attributes: {"data-clear": ""}, dataset: {sky: "night"}, box: {top: 0, bottom: 700}});
  const words = element({dataset: {sky: "day"}, box: {top: 700, bottom: 2000}});
  const {html, view, win, frames, draw} = visit({one: {".top": top}, skies: [opening, words]});
  assert.equal(opening.measured + words.measured, 0, "the page was measured while it was still opening");
  assert.equal(frames.length, 1);
  draw();
  assert.deepEqual([top.dataset.sky, top.classList.contains("solid")], ["night", false], "at the top it is clear");
  assert.equal(html.classList.contains("far"), false, "above the first screen the sky is night");
  opening.box = {top: -200, bottom: 500}; words.box = {top: 500, bottom: 1800};
  for (let i = 0; i < 5; i += 1) view.fire("scroll");
  assert.equal(frames.length, 1, "many scroll events share one frame");
  draw();
  assert.deepEqual([top.dataset.sky, top.classList.contains("solid")], ["night", true], "once the opening slides under it, it needs a plain band");
  assert.equal(top.style["--tint"], "#060817");
  opening.box = {top: -800, bottom: -100}; words.box = {top: -100, bottom: 1200};
  win.scrollY = 800;
  view.fire("scroll"); draw();
  assert.deepEqual([top.dataset.sky, top.classList.contains("solid")], ["day", true]);
  assert.equal(html.classList.contains("far"), true, "below the last screen it is morning, never black");
  assert.equal(top.style["--tint"], undefined, "the night colour may not stay behind on a white page");
  words.dataset.sky = "night";
  view.fire("sky"); draw();
  assert.equal(top.dataset.sky, "night", "when the film says that its sky has changed, the header looks again, also on a page that stands still");
});

test("one press on Book ends with a light header: the booking part stops behind the middle of the header, with its heading free", () => {
  const css = read("assets/css/style.css"), line = Number(read("assets/js/site.js").match(/\bLINE = (\d+)/)[1]);
  const stops = 16 * (Number(css.match(/html\{[^}]*scroll-padding-top:([\d.]+)rem/)[1]) + Number(css.match(/#book\{scroll-margin-top:(-[\d.]+)rem\}/)[1]));
  assert.ok(stops > 0 && stops <= line, `it stops ${stops}px down, and the header looks at what is ${line}px down`);
  for (const route of ["/", "/womens-hijama/", "/mens-hijama/"]) assert.match(page(route), /<section class="[^"]*" id="book" data-sky="day">/, route);
});

test("over the sunrise at the foot of the still opening the header is light, also in bigger letters and after a small scroll up; over the film it stays clear", () => {
  // Book on every other page opens the home page with the still opening. In bigger letters the booking part stops lower than the line the header looks at.
  const top = element({dataset: {sky: "night", tint: "#060817"}}), stage = element(), book = element({dataset: {sky: "day"}});
  const film = element({attributes: {"data-clear": ""}, dataset: {sky: "night", end: "#e4e7ec"}, contains: (part) => part === film, querySelector: () => stage});
  const {view, draw} = visit({one: {".top": top, "[data-film]": film}, skies: [film, book]});
  const header = (edge) => { film.box = {top: edge - 3000, bottom: edge}; book.box = {top: edge, bottom: edge + 4000}; view.fire("scroll"); draw(); return [top.dataset.sky, top.classList.contains("solid"), top.style["--tint"]]; };
  assert.deepEqual(header(36), ["day", true, undefined], "over the booking part itself");
  for (const edge of [39, 45, 54, 72, 100]) assert.deepEqual(header(edge), ["day", true, "#e4e7ec"], `the booking part starts ${edge}px down`);
  for (const edge of [140, 600]) assert.deepEqual(header(edge), ["night", true, "#060817"], `${edge}px down: here the sky behind it is still dark`);
  film.classList.add("run"); film.dataset.light = "night";
  assert.deepEqual(header(1200).slice(0, 2), ["night", false], "while the film plays, there is no band over it");
});

test("the sunnah days move on by themselves: passed days fade, the next month takes over, and old lists disappear", () => {
  const {months} = data("sunnah-days");
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const written = (iso) => { const date = new Date(`${iso}T12:00:00Z`); return `${days[date.getUTCDay()]} ${date.getUTCDate()} ${names[date.getUTCMonth()]}`; };
  const after = (iso) => new Date(Date.parse(`${iso}T00:00:00Z`) + 864e5).toISOString().slice(0, 10);
  const on = (day) => {
    const notes = [0, 1, 2].map(() => element({hidden: true})), moons = notes.map((note) => element({querySelector: () => note}));
    const times = moons.map((moon) => element({closest: () => moon})), month = element();
    const box = element({dataset: {sunnah: JSON.stringify(months)}, querySelectorAll: (selector) => (selector === "time" ? times : [month])});
    const row = element({dataset: {last: months[0][3]}}), until = element({dataset: {until: months[0][3]}});
    visit({all: {"[data-sunnah]": [box], "tr[data-last]": [row], "[data-until]": [until]}, day});
    return {hidden: box.hidden, month: month.textContent, dates: times.map(({dateTime}) => dateTime), words: times.map(({textContent}) => textContent), gone: moons.map(({classList}) => classList.contains("gone")), notes: notes.map(({hidden}) => !hidden), said: notes.map(({textContent}) => textContent), old: [row.hidden, until.hidden]};
  };
  for (const [name, a, b, c] of months) {
    assert.deepEqual(on(a), {hidden: false, month: name, dates: [a, b, c], words: [a, b, c].map(written), gone: [false, false, false], notes: [false, false, false], said: ["", "", ""], old: on(a).old}, name);
    assert.deepEqual([on(after(a)).gone, on(after(a)).notes], [[true, false, false], [true, false, false]], `${name}: the day after the 17th`);
    assert.deepEqual(on(after(a)).said, ["This one has passed", "", ""], `${name}: only the day that has passed says so`);
    assert.deepEqual([on(c).month, on(c).gone], [name, [true, true, false]], `${name}: the 21st itself still counts`);
  }
  assert.equal(on(after(months[0][3])).month, months[1][0], "the next month takes over the day after the 21st");
  assert.deepEqual([on(months[0][3]).old, on(after(months[0][3])).old], [[false, false], [true, true]], "a row leaves the table the day after its 21st");
  assert.equal(on(after(months.at(-1)[3])).hidden, true, "when the list runs out, nothing old is shown");
});

test("the film never starts, and loads nothing, for people who asked for less motion or data, or who came to book", () => {
  const open = ({reduced = false, connection = {}, hash = "", state = null}) => {
    const film = element({querySelector: () => { throw new Error("the film went on"); }}), asked = [], html = element();
    html.classList.add("long");
    vm.runInNewContext(read("assets/js/film.js"), {
      document: {documentElement: html, querySelector: () => film},
      window: {matchMedia: true, addEventListener() {}}, matchMedia: () => ({matches: reduced}), navigator: {connection}, location: {hash},
      history: {state, replaceState(next) { this.state = next; }}, Image: class { constructor() { asked.push(this); } },
    });
    assert.equal(html.classList.contains("long"), false, "a page without the film may not keep the length of the film");
    return [film.classList.contains("run"), asked.length];
  };
  assert.deepEqual(open({reduced: true}), [false, 0], "less motion");
  assert.deepEqual(open({connection: {saveData: true}}), [false, 0], "data saver");
  assert.deepEqual(open({connection: {effectiveType: "2g"}}), [false, 0], "a slow line");
  assert.deepEqual(open({hash: "#book"}), [false, 0], "straight to the booking section");
  assert.deepEqual(open({state: {film: "still"}}), [false, 0], "coming back to a page that was still");
  assert.throws(() => open({}), {message: "the film went on"}, "for everyone else it does start");
});

test("whoever reloads the home page, or comes back to it from Fresha, gets its full length before anything is on the screen, so the browser can put them back in their place", () => {
  const again = /<script>(try\{[^<]*)<\/script>/, script = page("/").match(again)[1];
  const open = (state) => {
    const html = element(), heard = {}, long = [];
    vm.runInNewContext(script, {history: {state}, document: {documentElement: html}, addEventListener: (type, run) => { heard[type] = run; }});
    long.push(html.classList.contains("long")); heard.load(); long.push(html.classList.contains("long"));
    return long;
  };
  assert.deepEqual(open({film: "play"}), [true, false], "long at once, but not for good if film.js never arrives");
  for (const state of [null, {}, {film: "still"}, {film: "wait"}]) assert.deepEqual(open(state), [false, false], JSON.stringify(state));
  const css = read("assets/css/style.css");
  assert.match(css, /\.film\.run,\.long \.film\{height:480vh;height:480svh\}/, "both have the same length, or the page would still move");
  assert.match(css, /\n\.film\{position:relative;overflow-anchor:none;/, "nothing in the film may be used to remember a place, because it stands still on the screen");
  assert.equal(css.match(/overflow-anchor/g).length, 1, "and that never changes: a browser that notices a change forgets the reader's place");
  assert.deepEqual(pageFiles.filter((file) => again.test(read(file))), ["index.html"], "only the home page has a film");
});

test("an opened folding phone gets the still page, where the whole cup can be seen; phones, tablets and computers keep the film", () => {
  /** Starts the film on a screen of this size. The style sheet makes the picture this tall on upright screens, so the words above the moon have room.
      `late` is the height of the first words in the letters that stand in for the real ones: then it returns how it is before and after those arrive. */
  const start = (width, height, state = null, {late = 0, real = 300, never = false} = {}) => {
    const letters = {here: !late, then: []}, upright = width <= height, asked = [], sized = (more) => element({offsetTop: 90, offsetHeight: 300, clientHeight: height, ...more});
    const parts = {canvas: sized({getContext: () => ({}), offsetHeight: upright ? Math.max(height, 752, 504 + .58 * width) : height}), ".stage": sized({offsetHeight: height}), ".acts": sized(), ".hero": sized(), ".scrim": sized()};
    const film = sized({offsetHeight: 5 * height, querySelector: (name) => parts[name], querySelectorAll: () => [1, 2, 3, 4].map(() => sized())});
    const html = element(), history = {state, replaceState(next) { this.state = next; }};
    if (state?.film === "play") html.classList.add("long");
    // Whatever makes a browser lay out the page: it has to have its full length then, or the browser puts a reader who comes back in the wrong place.
    const look = (answer) => { if (state?.film === "play" && history.state === state) assert.ok(html.classList.contains("long") || film.classList.contains("run"), `${width} by ${height}: the page was short for a moment`); return answer; };
    Object.defineProperty(parts[".hero"], "offsetHeight", {get: () => look(letters.here ? real : late)});
    Object.defineProperty(parts[".stage"], "clientHeight", {get() {
      assert.ok(film.classList.contains("run"), "measured while the page was short");
      assert.ok(before.plays || film.style.height === `${film.box.height}px`, `${width} by ${height}: only to try the film may not change the length of the page`);
      return height;
    }});
    const before = {plays: false}; film.box.height = 1234;
    vm.runInNewContext(read("assets/js/film.js"), {
      document: {documentElement: html, querySelector: (name) => (name === "[data-film]" ? film : null), fonts: {get status() { return letters.here ? "loaded" : "loading"; }, ready: {then(run) { letters.then.push(run); }}}},
      window: {matchMedia: true, get innerWidth() { return look(width); }, get innerHeight() { return look(height); }, scrollY: 0, addEventListener() {}, dispatchEvent() {}},
      matchMedia: (query) => ({matches: query.includes("aspect-ratio") && upright, addEventListener() {}}), navigator: {}, location: {hash: ""}, history,
      performance: {now: () => 0}, requestAnimationFrame() {}, Event: class {}, Image: class { set src(address) { asked.push(address); } },
    });
    const now = () => {
      assert.equal(html.classList.contains("long"), false, "film.js takes over the length of the page");
      assert.ok(!film.style.height, "the film gets its own height back");
      return {plays: film.classList.contains("run"), asked: asked.slice(), kept: history.state.film};
    };
    const first = now();
    if (!late) return first;
    before.plays = first.plays; letters.here = !never; letters.then.splice(0).forEach((run) => run());
    assert.equal(letters.then.length, 0, "it waits for the letters once: where a browser says ready while one is still on its way, waiting again and again would freeze the page");
    return [first, now()];
  };
  for (const [name, width, height] of [["a phone", 390, 844], ["a small phone", 360, 640], ["a folding phone, shut", 390, 745], ["a small tablet", 600, 800], ["a tablet", 768, 1024], ["a big tablet", 1024, 1366], ["a computer", 1440, 900]]) {
    const film = {plays: true, asked: [`/assets/img/reel/${width > height ? "wide" : "tall"}-00.avif`], kept: "play"}, still = {plays: false, asked: [], kept: "wait"};
    for (const state of [null, {film: "play"}, {film: "wait"}]) assert.deepEqual(start(width, height, state), film, `${name}, ${width} by ${height}: the film plays, the first picture is asked for alone, and a reload gets the long page at once`);
    // The real letters can arrive after the script. The ones that stand in for them may be too tall for the screen, or just fit where the real ones do not.
    assert.deepEqual(start(width, height, null, {late: height}), [still, film], `${name}: on a first visit the film starts once the real letters fit`);
    assert.deepEqual(start(width, height, {film: "play"}, {late: height}), [film, film], `${name}: whoever comes back keeps the film, and their place, while the letters are on their way`);
    assert.deepEqual(start(width, height, {film: "wait"}, {late: 300, real: height}), [still, still], `${name}: and whoever had the still page keeps that`);
    assert.deepEqual(start(width, height, {film: "play"}, {late: 300, real: height})[1], {...still, asked: film.asked}, `${name}: with all letters there, the words have to fit`);
    assert.deepEqual(start(width, height, {film: "play"}, {late: 300, never: true}), [film, film], `${name}: a letter that never comes changes nothing`);
  }
  for (const [width, height] of [[680, 720], [653, 745], [725, 790]]) {
    // Also when the same visit began on a screen where it did play: a folding phone that is opened, a phone that is turned.
    for (const state of [null, {film: "play"}, {film: "wait"}]) assert.deepEqual(start(width, height, state), {plays: false, asked: [], kept: "wait"}, `${width} by ${height}: the foot of the cup would be under the edge of the screen, and a reload may not start with an empty long page`);
  }
});

/** The home page and its film on one screen. `state` and `hash` are what the browser's history holds, `y` is how far someone had scrolled before the script came. The pictures arrive at once, or never when `broken`. With `later` the first one waits until `fail` is called. */
const cinema = ({state = null, hash = "", width = 390, height = 844, y = 0, broken = false, later = false} = {}) => {
  const heard = {}, asked = [], turned = [], watched = [], waiting = [], sized = (more) => element({offsetTop: 90, offsetHeight: 300, clientHeight: height, ...more});
  const hero = sized(), acts = [1, 2, 3, 4].map(() => sized()), bar = sized({offsetHeight: 70}), top = sized({offsetHeight: 76});
  const parts = {canvas: sized({getContext: () => ({drawImage() {}}), offsetHeight: height, box: {top: 0, width, height}}), ".stage": sized({offsetHeight: height}), ".acts": sized(), ".hero": hero, ".scrim": sized()};
  const win = {matchMedia: true, ResizeObserver: true, innerWidth: width, innerHeight: height, scrollY: y, addEventListener: (type, run) => { heard[type] = run; }, dispatchEvent() {}};
  const film = sized({offsetHeight: 5 * height, querySelector: (name) => parts[name], querySelectorAll: () => acts});
  // The film is five screens long, the still page 1234px.
  film.getBoundingClientRect = () => { const long = film.classList.contains("run") ? 5 * height : 1234; return {top: -win.scrollY, height: long, bottom: long - win.scrollY}; };
  win.scrollBy = (across, down) => { win.scrollY += down; };
  const history = {state, replaceState(next) { this.state = next; }}, location = {hash};
  vm.runInNewContext(read("assets/js/film.js"), {
    document: {documentElement: element(), querySelector: (name) => ({"[data-film]": film, ".mobile-bar": bar, ".top": top})[name] ?? null}, window: win, history, location,
    matchMedia: (query) => ({get matches() { return query.includes("aspect-ratio") && win.innerWidth <= win.innerHeight; }, addEventListener: (type, run) => turned.push(run)}), getComputedStyle: () => ({display: "flex"}),
    navigator: {}, performance: {now: () => 0}, requestAnimationFrame() {}, Event: class {}, ResizeObserver: class { constructor(run) { watched.push(run); } observe() {} },
    Image: class { set src(address) { asked.push(address); if (later) waiting.push(this); else if (broken) this.onerror(); else this.onload(); } },
  });
  return {
    fail: () => waiting.shift().onerror(), read: (below) => { win.scrollY = film.getBoundingClientRect().bottom + win.scrollY + below; }, below: () => 0 - film.getBoundingClientRect().bottom, y: () => win.scrollY,
    asked, history, location, hero, heard, plays: () => film.classList.contains("run"), watch: () => watched.forEach((run) => run()),
    turn(wide, tall) { win.innerWidth = wide; win.innerHeight = tall; turned.forEach((run) => run()); },
    at(p) { win.scrollY = p * 4 * height; heard.scroll(); return {hero: !hero.classList.contains("off"), step: acts.flatMap((act, n) => (act.classList.contains("on") ? [n + 1] : [])), bar: !bar.classList.contains("away")}; },
  };
};

test("whoever presses Book, goes to Fresha and comes back finds the same page: the new address remembers that the film played", () => {
  const visitor = cinema();
  visitor.location.hash = "#book"; visitor.history.state = null; visitor.heard.hashchange(); // what a browser does after a press on Book
  assert.equal(visitor.history.state?.film, "play");
  assert.equal(cinema({state: {film: "play"}, hash: "#book"}).plays(), true, "what was stored counts, not the address");
  assert.equal(cinema({hash: "#book"}).plays(), false, "whoever comes straight to the booking part keeps the still page");
});

test("a phone that cannot show the pictures of the film gets the still page, and a reload does not try again", () => {
  const old = cinema({broken: true});
  assert.deepEqual([old.plays(), old.asked.length, old.history.state?.film], [false, 1, "still"]);
  const again = cinema({state: old.history.state, broken: true});
  assert.deepEqual([again.plays(), again.asked.length], [false, 0], "the page may not grow and shrink again: that moves its reader each time");
});

test("whoever has reached the end of the film, or reads below it, keeps their place when its first picture fails or its script comes late; higher up nobody is moved", () => {
  for (const below of [2500, 80, 0, -844]) {
    const reader = cinema({later: true});
    assert.equal(reader.plays(), true, "it starts, and its first picture is still on the way");
    reader.read(below); reader.fail();
    assert.deepEqual([reader.plays(), reader.below()], [false, below], `${below}px below the film when its first picture fails`);
    const early = cinema({y: 1234 + below});
    assert.deepEqual([early.plays(), early.below()], [true, below], `${below}px below the still opening when the script comes and the film starts`);
  }
  const higher = cinema({later: true});
  higher.read(-2000); const y = higher.y(); higher.fail();
  assert.deepEqual([higher.plays(), higher.y()], [false, y], "in the middle of the film");
  assert.equal(cinema({y: 60}).y(), 60, "and on the first screen when the script comes");
});

test("whoever turns the phone, changes the window or makes the letters bigger stays on the line they were reading", () => {
  const high = (wide) => Math.round(40000 / wide);
  // Where a text belongs once the phone is on its side: as far down as before, or nearer if the screen is too low for that. One that has begun to slide under the
  // header keeps the same part hidden. Anything within 8px is left as it is.
  const aside = (y) => (y < 76 ? 76 - (76 - y) / high(390) * high(844) : Math.max(Math.min(y, 195), y * 390 / 844)), near = (phone, n, y, tell) => assert.ok(Math.abs(phone.at(n) - y) <= 8, `${tell}: text ${n} belongs at ${Math.round(y)} and is at ${phone.at(n)}`);
  // Browsers push the page too when its shape changes, each in its own way: not at all, too far down, too far up, or once more a moment later.
  for (const [push, later] of [[0, 0], [1900, 0], [-1700, 0], [0, 600], [900, -400]]) {
    for (const from of [60, 200, 640, 1178, 1945, 2600, 3400]) {
      const phone = paper(), tell = `scrolled ${from}px, the browser adds ${push} and ${later}`;
      phone.go(from);
      const n = phone.first(), y = phone.at(n);
      for (let turns = 1; turns <= 3; turns += 1) {
        phone.turn(844, 390, push, later); near(phone, n, aside(y), `${tell}, turned`);
        // An iPhone that is turning takes no notice of what a page asks for later.
        if (!later) assert.equal(phone.y(), phone.now.early, `${tell}: it is done in the first frame`);
        phone.turn(390, 844, -push, later); near(phone, n, y, `${tell}, turned back`);
      }
      const eyes = paper(); eyes.go(from);
      for (const size of [1.25, 1.5, 2, 1]) eyes.letters(size);
      near(eyes, n, y, `${tell}, letters bigger and back`);
    }
  }
  const again = paper();
  again.reload(2222); const n = again.first(), y = again.at(n);
  again.turn(844, 390); near(again, n, aside(y), "the page was loaded again, then the phone is turned");
  const viewer = paper({film: true});
  viewer.go(.5 * 4 * 844); viewer.turn(844, 390); assert.ok(Math.abs(viewer.part() - .5) < .01, `half way through the film, turned: ${viewer.part()}`);
  viewer.turn(390, 844); assert.ok(Math.abs(viewer.part() - .5) < .01, `half way through the film, turned back: ${viewer.part()}`);
  // Whatever stays in view while the page goes by can never be the line that someone reads. Is there something new in this list? Then site.js has to leave it out too.
  const sticks = [...read("assets/css/style.css").matchAll(/([^{}]+)\{[^{}]*position:(?:sticky|fixed)/g)].map((match) => match[1].trim());
  assert.deepEqual(sticks, [".js .top", ".run .stage", ".mobile-bar", ".row h2"]);
  // A page that glides would show its reader the whole way back.
  assert.doesNotMatch(read("assets/css/style.css"), /[{;]scroll-behavior:(?!auto)/);
});

test("nobody is moved by anything else: a folding toolbar, an opened answer, a scroll of their own, or a jump to the top", () => {
  const phone = paper(), still = (what) => assert.deepEqual(phone.moves, [], what);
  assert.equal(phone.open(), 0, "the page was measured while it was still opening");
  phone.go(1500);
  for (const [by, push] of [[86, 0], [-86, 0], [130, 40], [-130, -25]]) phone.toolbar(by, push);
  still("the toolbar of the phone folds away and comes back: the page is as wide and as long as before");
  phone.answer(true); phone.toolbar(86, 40);
  still("an answer is opened, and the scroll after it folds the toolbar");
  phone.answer(false); phone.toolbar(-86, -40);
  still("an answer is closed, and the toolbar comes back");
  phone.go(1900, false); phone.turn(844, 390); still("the phone is turned while the page still moves: then the browser is left alone");
  phone.go(2600); phone.zoom(2); phone.turn(390, 844); phone.go(2400); still("the reader has zoomed in with two fingers");
  phone.zoom(1); phone.turn(844, 390); assert.equal(phone.moves.length, 1, "once the reader rests again, the new line counts");
  const top = paper();
  top.go(2000); top.go(0); top.turn(844, 390); top.turn(390, 844);
  assert.deepEqual([top.moves, top.y()], [[], 0], "whoever jumped to the top stays there");
});

test("the film shows its words one step at a time, and on a phone the Book bar comes once the first two buttons have gone", () => {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const {at} = cinema({width, height});
    assert.deepEqual(at(0), {hero: true, step: [], bar: false}, "the first screen has its own Book buttons");
    for (const [p, step] of [[.13, []], [.2, [1]], [.33, []], [.4, [2]], [.6, [3]], [.8, []], [.9, [4]], [1, [4]]]) assert.deepEqual(at(p), {hero: false, step, bar: true}, `${width} by ${height} at ${p}`);
    assert.deepEqual(at(0), {hero: true, step: [], bar: false}, "and back at the top");
  }
});

test("seven pictures come first and all the others with the first scroll; a tablet that is turned gets the pictures of its new shape", () => {
  const {asked, at, turn} = cinema({width: 820, height: 1180}), of = (kind) => new Set(asked.filter((address) => address.includes(`/${kind}-`))).size;
  assert.deepEqual([asked.length, of("tall")], [7, 7]);
  at(.02);
  assert.deepEqual([asked.length, of("tall")], [47, 47], "each of them once");
  turn(1180, 820);
  assert.deepEqual([asked.length, of("wide")], [47 + 55, 55]);
});

test("letters that a reader makes bigger while the page is open bring the still page once the words no longer fit, and the film again when they do", () => {
  const visitor = cinema();
  visitor.watch(); assert.equal(visitor.plays(), true);
  visitor.hero.offsetHeight = 800; visitor.watch();
  assert.deepEqual([visitor.plays(), visitor.history.state.film], [false, "wait"]);
  visitor.hero.offsetHeight = 300; visitor.watch();
  assert.deepEqual([visitor.plays(), visitor.history.state.film], [true, "play"]);
});

test("on a phone the first picture starts under the words and rises once they have gone, with sky all the way up; on a computer it stays where it is", () => {
  /** Plays the film on one screen. `stands` is where the style sheet puts the first picture. Returns what is on the canvas when the scroll rests at p. */
  const play = (width, height, stands) => {
    const upright = width <= height, box = {top: 0, width, height}, sized = (more) => element({offsetTop: 90, offsetHeight: 300, clientHeight: height, ...more});
    let drawn = [], waiting = [], now = 0;
    const told = [];
    const context = {drawImage: (image, ...numbers) => drawn.push(numbers)};
    const canvas = sized({getContext: () => context, box, offsetHeight: height}), hero = sized(), heard = {};
    const parts = {canvas, ".still": element({box: {top: stands.top, width, height: stands.height}}), ".stage": sized({offsetHeight: height}), ".acts": sized(), ".hero": hero, ".scrim": sized()};
    const film = sized({offsetHeight: 5 * height, querySelector: (name) => parts[name], querySelectorAll: () => [1, 2, 3, 4].map(() => sized())});
    const win = {matchMedia: true, innerWidth: width, innerHeight: height, scrollY: 0, addEventListener(type, run) { heard[type] = run; }, dispatchEvent({type}) { told.push(type); }};
    film.getBoundingClientRect = () => ({top: -win.scrollY});
    vm.runInNewContext(read("assets/js/film.js"), {
      document: {documentElement: element(), querySelector: (name) => (name === "[data-film]" ? film : null)}, window: win,
      matchMedia: (query) => ({matches: query.includes("aspect-ratio") && upright, addEventListener() {}}), navigator: {}, location: {hash: ""}, history: {state: null, replaceState() {}},
      performance: {now: () => now}, requestAnimationFrame(run) { waiting.push(run); }, Event: class { constructor(type) { this.type = type; } }, Image: class { set src(address) { this.onload(); } },
    });
    return Object.assign((p) => {
      win.scrollY = p * 4 * height; heard.scroll();
      for (let i = 0; i < 400 && waiting.length; i += 1) { now += 16; drawn = []; waiting.splice(0).forEach((run) => run(now)); if (drawn.length) canvas.last = drawn; }
      assert.equal(waiting.length, 0, "the picture comes to rest");
      const [, y, , h] = canvas.last[0], sky = canvas.last.find((numbers) => numbers.length === 8);
      assert.ok(y <= 0 || (sky && sky[5] === 0 && sky[7] >= y), `${width} by ${height} at ${p}: an empty strip above the picture`);
      assert.ok(y + h >= height - 1, `${width} by ${height} at ${p}: an empty strip under the picture`);
      return {y: Math.round(y), h: Math.round(h), words: !hero.classList.contains("off")};
    }, {light: () => [film.dataset.light, told.splice(0)]});
  };
  const phone = play(390, 844, {top: 165, height: 750});
  assert.deepEqual(phone(0), {y: 165, h: 750, words: true}, "exactly where the still picture was, so nothing jumps");
  let before = 165;
  for (let p = 0; p <= .2; p += .01) {
    const {y, words} = phone(p);
    assert.ok(!words || y === 165, `${p.toFixed(2)}: the moon may not slide under words that are still there`);
    assert.ok(y <= before, `${p.toFixed(2)}: the picture only goes up`); before = y;
  }
  assert.deepEqual(phone(.2), {y: 0, h: 844, words: false}, "then it fills the screen");
  assert.deepEqual(phone(0), {y: 165, h: 750, words: true}, "and scrolling back brings the words and the first picture back");
  // The picture glides on after the last scroll, for instance after one press on Book. The header is told when night turns to day. It stayed black over the light booking part.
  phone.light(); phone(1);
  assert.deepEqual(phone.light(), ["day", ["sky"]]);
  phone(0);
  assert.deepEqual(phone.light(), ["night", ["sky"]]);
  const computer = play(1440, 900, {top: 0, height: 900});
  for (const p of [0, .05, .1, .2]) assert.deepEqual(computer(p), {y: 0, h: 900, words: p <= .115}, `a computer at ${p}`);
});

test("every date in data/ is a real day", () => {
  let checked = 0;
  const walk = (value, where) => {
    if (typeof value === "string" && /^\d{4}\D\d{1,2}\D\d{1,2}$/.test(value)) {
      const [year, month, day] = value.split("-").map(Number), date = new Date(Date.UTC(year, month - 1, day));
      assert.match(value, /^\d{4}-\d{2}-\d{2}$/, `${where}: ${value}`);
      assert.deepEqual([date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()], [year, month, day], `${where}: there is no ${value}`);
      checked += 1;
    } else if (value && typeof value === "object") for (const [key, item] of Object.entries(value)) walk(item, `${where} ${key}`);
  };
  for (const name of fs.readdirSync(path.join(root, "data")).filter((file) => file.endsWith(".json"))) walk(JSON.parse(read(`data/${name}`)), name);
  assert.ok(checked >= 60, `only ${checked} dates were found`);
});

test("nobody can pay without reading that skin is cut, that blood is drawn and that they may not eat", () => {
  for (const route of ["/womens-hijama/", "/mens-hijama/", "/services/", "/full-body-cupping/"]) {
    const text = visibleText(mainOf(page(route)));
    assert.match(text, /Then we make small, shallow cuts with a new blade, and a small amount of blood is drawn\./, `${route}: what happens`);
    assert.match(text, /Nothing to eat for six hours before\./, `${route}: food`);
    assert.match(text, /ask a doctor first/i, `${route}: who should ask a doctor`);
  }
});

test("the first Book buttons say where they lead before anyone presses them", () => {
  const line = "Opens Fresha, our booking page. It says Sincerity Ruqyah Centre. That is us.";
  for (const route of ["/", "/womens-hijama/", "/mens-hijama/", "/full-body-cupping/"]) {
    const main = mainOf(page(route)), before = main.slice(0, main.indexOf(line));
    assert.ok(main.includes(line), `${route}: nothing said about Fresha`);
    const buttons = anchors(before).filter(({tag}) => /class="btn/.test(tag));
    assert.ok(buttons.length >= 1 && buttons.every(({href}) => /^https:\/\/www\.fresha\.com\//.test(href)), `${route}: the line must stand right under the first booking buttons`);
  }
});
