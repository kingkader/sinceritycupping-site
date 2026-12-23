// The home page film: scrolling moves one clear cup from night to morning. The still page is used when motion or data should be saved, when the words
// or the cup do not fit on one screen (a phone held sideways, a zoomed page, an opened folding phone), and when someone comes straight to the booking section.
// Caches ask for this file again after five minutes, see _headers.
(function () {
  "use strict";
  var film = document.querySelector("[data-film]"), root = document.documentElement, net = navigator.connection || {};
  // Someone who comes back gets a long page from its first moment on: a line in the head of the page adds "long". It goes when the film stays still, or once
  // "run" gives the page the same length, and never before that: a page that is short for one moment loses the reader's place.
  if (!film || !window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches || net.saveData || /2g/.test(net.effectiveType || "")) { root.classList.remove("long"); return; }
  // The choice is kept with the browser's history, so coming back from Fresha, or reloading, lands on a page of the same length and in the same place.
  var past = history.state && history.state.film, still = past ? past === "still" : location.hash.length > 1, playing = false, late = null;
  var keep = function () {
    var now = still ? "still" : playing ? "play" : "wait";
    if (!history.state || history.state.film !== now) try { history.replaceState({film: now}, ""); } catch (error) { /* the page works without it */ }
  };
  window.addEventListener("hashchange", keep);
  if (still) { root.classList.remove("long"); keep(); return; }

  var canvas = film.querySelector("canvas"), ctx = canvas.getContext("2d", {alpha: false}), stage = film.querySelector(".stage"), list = film.querySelector(".acts");
  var hero = film.querySelector(".hero"), scrim = film.querySelector(".scrim"), acts = [].slice.call(film.querySelectorAll(".act")), header = document.querySelector(".top"), bar = document.querySelector(".mobile-bar");
  var tallQuery = matchMedia("(max-aspect-ratio: 1/1)");
  var sets = {wide: {n: 55, w: 1600, h: 900, dawn: .8}, tall: {n: 47, w: 960, h: 1440, dawn: .85}}, FIRST = 7;
  var set, frames = [], release = null, begun = false, broken = false, seen = [0, 0];
  var start = 0, length = 1, drawn = -1, shown = -1, target = 0, moved = 0, before = 0, running = false;
  // On an upright screen the first picture starts lower, just under the words (the style sheet puts it there). It rises to its own place once they have gone.
  var first = film.querySelector(".still") || canvas, from = null, low = false, lift = 1, rise = 1, risen = -1;
  // Scroll position to film position. The moon is pulled into the cup as the cups go on, and the sun rises with no words over it.
  var CUE = [[0, 0], [.13, .07], [.30, .20], [.37, .40], [.52, .46], [.58, .52], [.73, .56], [.85, 1], [1, 1]];
  // When each step's words show. On a computer, Space and Page Down stop on every step (pressed and checked in Chrome from 1280 to 2560 wide).
  var SHOW = [[.15, .315], [.345, .515], [.545, .75], [.84, 2]];

  function at(p) { for (var i = 1; i < CUE.length; i++) if (p <= CUE[i][0]) { var a = CUE[i - 1], b = CUE[i]; return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); } return 1; }
  function nearest(i) { for (var d = 0; d < set.n; d++) { if (frames[i - d] && frames[i - d].ok) return frames[i - d]; if (frames[i + d] && frames[i + d].ok) return frames[i + d]; } return null; }
  /** Height and top of the picture when it covers a box. */
  function cover(top, width, height) { var h = set.h * Math.max(width / set.w, height / set.h); return {h: h, y: top + (height - h) / 2}; }
  function paint(image, alpha) {
    var W = canvas.width, to = cover(0, W, canvas.height), h = from.h + (to.h - from.h) * rise, y = from.y + (to.y - from.y) * rise, w = h * set.w / set.h;
    ctx.globalAlpha = alpha; ctx.drawImage(image, (W - w) / 2, y, w, h);
    // The sky above the picture is its own top line, stretched.
    if (y > 0) ctx.drawImage(image, 0, 0, set.w, 1, 0, 0, W, Math.ceil(y));
  }
  // Words follow the scroll at once. The picture glides after it, and when the scroll stops it comes to rest on one whole frame.
  function words(p) {
    var gone = p > (low ? .05 : .115);
    hero.classList.toggle("off", gone);
    acts.forEach(function (act, n) { act.classList.toggle("on", p >= SHOW[n][0] && p < SHOW[n][1]); act.classList.toggle("off", p >= SHOW[n][1]); });
    scrim.classList.toggle("off", p > SHOW[2][1]);
    root.classList.toggle("moved", gone);
    if (bar) bar.classList.toggle("away", !gone);
  }
  function show(f) {
    var i = Math.floor(f), part = f - i, a = nearest(i), b = part > .01 ? nearest(Math.min(i + 1, set.n - 1)) : a;
    if (!a) return;
    paint(a, 1); if (b && b !== a) paint(b, part); ctx.globalAlpha = 1; canvas.style.visibility = "visible";
    // The words turn dark only when a morning picture is really on the screen. The page may have stopped moving by then, so the header is told to look again.
    var light = a.n / (set.n - 1) > set.dawn ? "day" : "night";
    if (film.dataset.light !== light) { film.dataset.light = film.dataset.sky = light; window.dispatchEvent(new Event("sky")); }
  }
  function tick(now) {
    if (!playing) { running = false; return; }
    var resting = now - moved > 140, goal = resting ? Math.round(target) : target;
    var step = 1 - Math.exp(-Math.min(50, now - before) / 80);
    rise = shown < 0 ? lift : rise + (lift - rise) * step; shown = shown < 0 ? goal : shown + (goal - shown) * step;
    before = now;
    if (Math.abs(goal - shown) < .006) shown = goal;
    if (Math.abs(lift - rise) < .002) rise = lift;
    if (shown !== drawn || rise !== risen) { show(shown); drawn = shown; risen = rise; }
    if (!resting || shown !== goal || rise !== lift) requestAnimationFrame(tick); else running = false;
  }
  function wake() { if (!running) { running = true; before = performance.now(); requestAnimationFrame(tick); } }
  function ask() {
    if (!playing) return;
    var p = Math.min(1, Math.max(0, (window.scrollY - start) / length));
    if (!begun && p > .004) { begun = true; if (release) release(); }
    var part = low ? Math.min(1, Math.max(0, (p - .05) / .09)) : 1; lift = part * part * (3 - 2 * part);
    target = at(p) * (set.n - 1); moved = performance.now(); words(p); wake();
  }
  // The night picture comes first and alone. A few more follow, and the rest wait for the first scroll.
  function load() {
    var kind = tallQuery.matches ? "tall" : "wide", mine, order = [], sent = 0, parked = 0, i, step;
    set = sets[kind]; mine = frames = new Array(set.n); drawn = shown = -1; canvas.style.visibility = "hidden";
    for (step = 16; step >= 1; step = step / 2) for (i = 0; i < set.n; i += step) if (order.indexOf(i) < 0) order.push(i);
    if (order.indexOf(set.n - 1) > 1) { order.splice(order.indexOf(set.n - 1), 1); order.splice(1, 0, set.n - 1); }
    var next = function () {
      if (!order.length || mine !== frames) return;
      if (!begun && sent >= FIRST) { parked++; return; }
      var n = order.shift(), image = new Image(); sent++; image.n = n; image.decoding = "async";
      image.onload = function () { image.ok = true; mine[n] = image; drawn = -1; if (mine !== frames) return; wake(); next(); if (n === 0) { next(); next(); next(); } };
      // Older phones cannot show these pictures. The next reload does not try again: the page would grow and shrink, and move its reader, every time.
      image.onerror = function () { if (n === 0) { var end = film.getBoundingClientRect().bottom; broken = still = true; leave(); hold(end); } else next(); };
      image.src = "/assets/img/reel/" + kind + "-" + (n < 10 ? "0" : "") + n + ".avif";
    };
    release = function () { var waiting = parked; parked = 0; while (waiting-- > 0) next(); };
    next();
  }
  function fits() {
    var room = Math.min(stage.clientHeight, window.innerHeight), head = header ? header.offsetHeight : 76, foot = bar && getComputedStyle(bar).display !== "none" ? bar.offsetHeight : 0;
    if (hero.offsetTop + hero.offsetHeight > room - (tallQuery.matches ? 48 : 0)) return false; // on an upright screen some of the moon has to show under the words
    // An opened folding phone is wide but short: the foot of the cup would stand under the edge of the screen. The still page shows all of it.
    if (tallQuery.matches && window.innerWidth > 480 && canvas.offsetHeight > room * 1.15) return false;
    return acts.every(function (act) { return tallQuery.matches ? act.offsetTop + act.offsetHeight <= room - foot : act.offsetHeight <= room - 2 * Math.max(head, foot); });
  }
  function enter() { playing = true; film.classList.add("run"); root.classList.remove("long"); list.classList.add("on"); }
  function leave() {
    playing = false; frames = []; film.classList.remove("run"); list.classList.remove("on"); root.classList.remove("moved");
    [hero, scrim].concat(acts).forEach(function (part) { part.classList.remove("on", "off"); });
    film.removeAttribute("data-light"); film.dataset.sky = "night"; keep();
    window.dispatchEvent(new Event("scroll"));
  }
  /** The film and the still page differ in length. Whoever is at the end of them, or reads further down, keeps their place when one takes the place of the other.
      Only for changes that this file makes alone. When a phone is turned the browser moves the page too, so there site.js brings the reader back. */
  function hold(end) { var moved = film.getBoundingClientRect().bottom - end; if (end <= window.innerHeight && moved) window.scrollBy(0, moved); }
  function size() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2), box = canvas.getBoundingClientRect(), W = Math.round(box.width * ratio), H = Math.round(box.height * ratio);
    if (canvas.width !== W) canvas.width = W; if (canvas.height !== H) canvas.height = H;
    var stands = first.getBoundingClientRect(), to = cover(0, W, H); from = cover((stands.top - box.top) * ratio, stands.width * ratio, stands.height * ratio); from.y = Math.max(from.y, H - from.h); low = Math.abs(from.y - to.y) > 2 * ratio;
    start = film.getBoundingClientRect().top + window.scrollY; length = Math.max(1, film.offsetHeight - stage.offsetHeight); drawn = -1; ask();
  }
  // A phone's toolbar folding away only changes the height a little: then the layout stays as it is and nothing jumps.
  function measure(always) {
    if (broken) return;
    var changed = always === true || window.innerWidth !== seen[0] || Math.abs(window.innerHeight - seen[1]) > 150;
    if (changed) {
      seen = [window.innerWidth, window.innerHeight];
      // To try it may not change the length of the page: where the film does not fit, a reader further down would be moved for nothing.
      if (!playing) { film.style.height = film.getBoundingClientRect().height + "px"; enter(); }
      var fit = fits(); film.style.height = "";
      // The letters that stand in for late ones are a little taller or shorter. Until all have come, whoever comes back keeps what they had. Then it is measured
      // again, once: a browser may say "ready" while one is still on its way, and waiting anew each time would freeze the page.
      if (late === null) { late = !!document.fonts && document.fonts.status === "loading"; if (late) document.fonts.ready.then(function () { late = false; measure(true); }); }
      if (late && past) fit = past === "play";
      if (!fit) { leave(); return; }
      if (!frames.length) load();
      keep();
    }
    if (playing) size();
  }
  // On a slow line someone may already be reading further down when this file comes.
  var end = film.getBoundingClientRect().bottom; measure(true); hold(end);
  window.addEventListener("scroll", ask, {passive: true}); window.addEventListener("resize", measure);
  tallQuery.addEventListener("change", function () { frames = []; measure(true); });
  hero.addEventListener("focusin", function () { if (hero.classList.contains("off")) window.scrollTo(0, start); });
  // Bigger letters or wider spacing, set by the reader, can make the words too tall for one screen.
  if (window.ResizeObserver) { var tall = 0; new ResizeObserver(function () { var h = hero.offsetHeight; if (tall && h !== tall) measure(true); tall = h; }).observe(hero); }
})();
