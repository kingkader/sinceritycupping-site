// The menu, the header and the coming sunnah days, on every page. Caches ask for this file again after five minutes, see _headers.
(function () {
  "use strict";
  var root = document.documentElement;
  var one = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var top = one(".top"), bar = one(".mobile-bar"), hero = one(".hero"), film = one("[data-film]");

  // Phone menu. While it is open, the page behind it cannot be scrolled, tapped or reached with the keyboard.
  var button = one(".menu-btn"), menu = one("#menu"), word = one(".menu-btn .word");
  if (button && menu) {
    var behind = all(".skip, main, footer, .mobile-bar");
    var isOpen = function () { return button.getAttribute("aria-expanded") === "true"; };
    var setMenu = function (open) {
      button.setAttribute("aria-expanded", String(open)); menu.classList.toggle("open", open); root.classList.toggle("menu-open", open);
      if (word) word.textContent = open ? "Close" : "Menu";
      behind.forEach(function (part) { part.inert = open; });
    };
    button.addEventListener("click", function () { setMenu(!isOpen()); });
    document.addEventListener("keydown", function (event) { if (event.key === "Escape" && isOpen()) { setMenu(false); button.focus(); } });
    menu.addEventListener("click", function (event) { if (event.target.closest("a")) setMenu(false); });
    window.addEventListener("resize", function () { if (isOpen() && getComputedStyle(button).display === "none") setMenu(false); });
  }

  // Whoever turns the phone, changes the window or makes the letters bigger stays on the line they were reading. Browsers try this themselves, but they hold on to
  // what stands at the top of the screen, and that is our header. In the film the same moment comes back.
  // The headings of a .row are no use for this: on a wide screen they stay in view while their texts go by.
  var lines = all("main h1, main h2, main h3, main p, main li, main dt, main dd, main tr, main summary, footer p, footer li").filter(function (el) { return !(film && film.contains(el)) && !el.matches(".row h2"); });
  var place = null, at = 0, was = "", rest = 0, turning = false;
  var size = function () { return root.clientWidth + " " + root.scrollHeight; };
  var mark = function () {
    place = null;
    if (window.scrollY < 40) return;
    var high = window.innerHeight, head = top.offsetHeight, box = film && film.getBoundingClientRect(), i;
    at = window.scrollY; was = size();
    if (box && box.bottom > high / 2) { place = {part: box.top / (box.height - high)}; return; }
    // The first text that the header does not hide, and the smallest piece of it. Of a long one that runs under the header, the part above counts too.
    for (i = 0; i < lines.length && (!place || place.line.contains(lines[i])); i++) {
      box = lines[i].getBoundingClientRect();
      if (box.height && box.bottom > head + 4) place = {line: lines[i], y: box.top, high: high, part: Math.max(0, (head - box.top) / box.height)};
    }
  };
  var back = function () {
    turning = false;
    // Whoever has zoomed in with two fingers looks at one corner of the page. There the browser knows best.
    if (!place || window.visualViewport && window.visualViewport.scale > 1.01) return;
    var high = window.innerHeight, line = place.line, box = (line || film).getBoundingClientRect(), want;
    if (!line) want = place.part * (box.height - high);
    else if (place.part) want = top.offsetHeight - place.part * box.height;
    // As far down as before. In a lower window a line from further down would be out of sight, so it moves up with the edge.
    else want = Math.max(Math.min(place.y, high / 2), place.y * Math.min(1, high / place.high));
    if (box.height && Math.abs(box.top - want) > (line ? 8 : high / 4)) window.scrollBy(0, box.top - want);
    at = window.scrollY; was = size();
  };
  // In the first frame after the change. An iPhone that is turning takes no notice of what a page asks for later than that.
  var change = function () { turning = true; requestAnimationFrame(back); };
  if (top) {
    window.addEventListener("scroll", function () {
      if (place && (turning || Math.abs(window.scrollY - at) < 2)) return; // the browser or this script, not the reader
      place = null; clearTimeout(rest); rest = setTimeout(mark, 150);
    }, {passive: true});
    // The toolbar of a phone that folds away changes the window too. Then the page is as wide and as long as before: nothing has moved, so nothing is done.
    window.addEventListener("resize", function () { if (size() !== was) change(); });
    // The header grows with the letters, and with nothing that a visitor opens on the page.
    if (window.ResizeObserver) new ResizeObserver(change).observe(top);
    // An answer that was opened makes the page longer. That is the reader's own doing.
    document.addEventListener("toggle", mark, true);
  }

  // The header takes the colour of the sky behind it. Once a page opening starts to slide under it, it gets a plain band, so words never cross words.
  var skies = all("main > :not(.skyline), .skyline > li, .acts, .scene[data-clear], footer"), LINE = 38, waiting = false;
  var look = function () {
    var sky = null, box = null, i;
    waiting = false;
    for (i = skies.length - 1; i >= 0; i--) { box = skies[i].getBoundingClientRect(); if (box.top <= LINE && box.bottom > LINE) { sky = skies[i]; break; } }
    if (!sky) return;
    var playing = !!film && film.classList.contains("run"), open = sky.hasAttribute("data-clear"), tint = sky.dataset.tint || "";
    if (playing && film.contains(sky)) { sky = film; open = true; box = film.querySelector(".stage").getBoundingClientRect(); tint = film.dataset.light === "day" ? film.dataset.end : ""; }
    else if (open && !tint) tint = top.dataset.tint || "";
    // The still opening ends in a sunrise. Its last strip is light, so the header is light there too, for instance right after Book was pressed on another page.
    var dawn = !!film && !playing && sky === film && box.bottom - LINE < 64;
    if (dawn) tint = film.dataset.end;
    var clear = open && (box.top > -8 || sky.classList.contains("scene"));
    top.dataset.sky = dawn ? "day" : sky.dataset.sky || "day";
    top.classList.toggle("solid", !clear);
    if (!clear && tint) top.style.setProperty("--tint", tint); else top.style.removeProperty("--tint");
    // The colour behind the page shows when a thumb pulls past its end: night above the first screen, morning below the last one.
    root.classList.toggle("far", window.scrollY > 400);
    // The phone bar waits until the Book buttons of the first screen have gone. While the film plays, film.js does this.
    if (bar && hero && !playing) bar.classList.toggle("away", hero.getBoundingClientRect().bottom > 76);
  };
  var soon = function () { if (!waiting) { waiting = true; requestAnimationFrame(look); } };
  // "sky" comes from film.js, when its picture turns from night to day or back.
  if (top && skies.length) { window.addEventListener("scroll", soon, {passive: true}); window.addEventListener("resize", soon); window.addEventListener("sky", soon); soon(); }

  // The sunnah days move forward by themselves.
  var now = new Date(), pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var today = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  // Written by hand, so a date looks the same here as in the printed page. (Browsers disagree about "Sep" and "Sept".)
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var say = function (iso) { var day = new Date(iso + "T12:00:00Z"); return DAYS[day.getUTCDay()] + " " + day.getUTCDate() + " " + MONTHS[day.getUTCMonth()]; };
  all("[data-sunnah]").forEach(function (box) {
    var next = JSON.parse(box.dataset.sunnah).filter(function (row) { return row[3] >= today; })[0];
    if (!next) { box.hidden = true; return; }
    Array.prototype.forEach.call(box.querySelectorAll("time"), function (el, i) {
      el.dateTime = next[i + 1]; el.textContent = say(next[i + 1]);
      var moon = el.closest("div"), gone = moon.querySelector("[data-gone]");
      moon.classList.toggle("gone", next[i + 1] < today);
      // Written only once it is true, so a program that reads the page without its styles never hears it too early.
      if (gone) { gone.hidden = next[i + 1] >= today; gone.textContent = gone.hidden ? "" : "This one has passed"; }
    });
    Array.prototype.forEach.call(box.querySelectorAll("[data-month]"), function (el) { el.textContent = next[0]; });
  });
  all("tr[data-last]").forEach(function (row) { if (row.dataset.last < today) row.hidden = true; });
  all("[data-until]").forEach(function (el) { if (el.dataset.until < today) el.hidden = true; });
})();
