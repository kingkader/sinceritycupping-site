// The home page film: scrolling moves one clear cup from night to morning. Still pictures are used when motion or data should be saved.
(function () {
  "use strict";
  var film = document.querySelector("[data-film]"), root = document.documentElement;
  var net = navigator.connection || {};
  if (!film || !window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches || net.saveData || /2g/.test(net.effectiveType || "")) return;
  var canvas = film.querySelector("canvas"), ctx = canvas.getContext("2d", {alpha: false});
  var hero = film.querySelector(".hero"), scrim = film.querySelector(".scrim"), acts = [].slice.call(film.querySelectorAll(".act")), header = document.querySelector(".top"), bar = document.querySelector(".mobile-bar");
  var tallQuery = matchMedia("(max-aspect-ratio: 1/1)");
  var sets = {wide: {n: 55, w: 1600, h: 900, dawn: .8}, tall: {n: 47, w: 960, h: 1440, dawn: .85}}, set, frames, start, length, drawn = -1, shown = -1, target = 0, moved = 0, before = 0, running = false;
  // Scroll position to film position. The moon is pulled into the cup as the cups go on, and the sun rises with no words over it.
  var CUE = [[0, 0], [.13, .07], [.30, .20], [.37, .40], [.52, .46], [.58, .52], [.70, .56], [.89, 1], [1, 1]];
  var SHOW = [[.15, .315], [.345, .515], [.545, .705], [.905, 2]];

  function at(p) { for (var i = 1; i < CUE.length; i++) if (p <= CUE[i][0]) { var a = CUE[i - 1], b = CUE[i]; return a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0]); } return 1; }
  function nearest(i) { for (var d = 0; d < set.n; d++) { if (frames[i - d] && frames[i - d].ok) return frames[i - d]; if (frames[i + d] && frames[i + d].ok) return frames[i + d]; } return null; }
  function paint(image, alpha) {
    var W = canvas.width, H = canvas.height, k = Math.max(W / set.w, H / set.h), w = set.w * k, h = set.h * k;
    ctx.globalAlpha = alpha; ctx.drawImage(image, (W - w) / 2, (H - h) / 2, w, h);
  }
  // Words follow the scroll at once. The picture glides after it, and when the scroll stops it comes to rest on one whole frame.
  function words(p) {
    hero.classList.toggle("off", p > .115);
    acts.forEach(function (act, n) { act.classList.toggle("on", p >= SHOW[n][0] && p < SHOW[n][1]); act.classList.toggle("off", p >= SHOW[n][1]); });
    scrim.classList.toggle("off", p > .705);
    root.classList.toggle("moved", p > .115);
    if (bar) bar.classList.toggle("away", p <= .115);
  }
  function show(f) {
    var i = Math.floor(f), part = f - i, a = nearest(i), b = part > .01 ? nearest(Math.min(i + 1, set.n - 1)) : a;
    if (!a) return;
    paint(a, 1); if (b && b !== a) paint(b, part); ctx.globalAlpha = 1; canvas.style.visibility = "visible";
    var light = f / (set.n - 1) > set.dawn ? "day" : "night";
    if (film.dataset.light !== light) { film.dataset.light = film.dataset.sky = light; if (header && !header.classList.contains("solid")) header.dataset.sky = light; }
  }
  function tick(now) {
    var still = now - moved > 140, goal = still ? Math.round(target) : target;
    shown = shown < 0 ? goal : shown + (goal - shown) * (1 - Math.exp(-Math.min(50, now - before) / 80));
    before = now;
    if (Math.abs(goal - shown) < .006) shown = goal;
    if (shown !== drawn) { show(shown); drawn = shown; }
    if (!still || shown !== goal) requestAnimationFrame(tick); else running = false;
  }
  function wake() { if (!running) { running = true; before = performance.now(); requestAnimationFrame(tick); } }
  function ask() {
    var p = Math.min(1, Math.max(0, (window.scrollY - start) / length));
    target = at(p) * (set.n - 1); moved = performance.now(); words(p); wake();
  }
  function measure() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2), box = canvas.getBoundingClientRect();
    canvas.width = Math.round(box.width * ratio); canvas.height = Math.round(box.height * ratio);
    start = film.getBoundingClientRect().top + window.scrollY; length = film.offsetHeight - window.innerHeight; drawn = -1; ask();
  }
  function load() {
    var kind = tallQuery.matches ? "tall" : "wide"; set = sets[kind]; frames = new Array(set.n); drawn = shown = -1; canvas.style.visibility = "hidden";
    var mine = frames, order = [], i, step;
    for (step = 16; step >= 1; step = step / 2) for (i = 0; i < set.n; i += step) if (order.indexOf(i) < 0) order.push(i);
    if (order.indexOf(set.n - 1) > 1) { order.splice(order.indexOf(set.n - 1), 1); order.splice(1, 0, set.n - 1); }
    var next = function () {
      if (!order.length || mine !== frames) return;
      var n = order.shift(), image = new Image(); image.decoding = "async";
      image.onload = function () { image.ok = true; mine[n] = image; drawn = -1; wake(); next(); };
      image.onerror = function () { if (n === 0) stop(); else next(); };
      image.src = "/assets/img/film/" + kind + "-" + (n < 10 ? "0" : "") + n + ".avif";
    };
    next(); next(); next(); next();
  }
  function stop() { film.classList.remove("run"); film.querySelector(".acts").classList.remove("on"); }
  function begin() {
    film.classList.add("run"); film.querySelector(".acts").classList.add("on"); load(); measure();
    window.addEventListener("scroll", ask, {passive: true}); window.addEventListener("resize", measure);
    tallQuery.addEventListener("change", function () { load(); measure(); });
    hero.addEventListener("focusin", function () { if (hero.classList.contains("off")) window.scrollTo(0, start); });
  }
  begin();
})();
