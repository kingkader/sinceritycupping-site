// The menu, the header, the first free days and the coming sunnah days, on every page. Caches ask for this file again after five minutes, see _headers.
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

  // Dates: show a first free day only while it is true, and move the sunnah days forward by themselves.
  var now = new Date(), pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var today = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()), clock = pad(now.getHours()) + ":" + pad(now.getMinutes());
  // Written by hand, so a date looks the same here as in the printed page. (Browsers disagree about "Sep" and "Sept".)
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var say = function (iso) { var day = new Date(iso + "T12:00:00Z"); return DAYS[day.getUTCDay()] + " " + day.getUTCDate() + " " + MONTHS[day.getUTCMonth()]; };
  // These words too are written only while they are true. "Today" goes an hour before we close, when the last visit of the day is about to start.
  all("[data-free]").forEach(function (el) {
    var age = (new Date(today) - new Date(el.dataset.checked)) / 864e5;
    if (el.dataset.free === today && clock >= el.dataset.by) return;
    if (el.dataset.free >= today && age >= 0 && age < 3) { el.textContent = "Next available: " + say(el.dataset.free).replace(/ /g, "\u00a0"); el.hidden = false; }
  });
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
