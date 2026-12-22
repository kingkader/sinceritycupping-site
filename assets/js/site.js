(function () {
  "use strict";
  var one = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Phone menu
  var button = one(".menu-btn"), menu = one("#menu");
  if (button && menu) {
    var setMenu = function (open) { button.setAttribute("aria-expanded", String(open)); menu.classList.toggle("open", open); };
    button.addEventListener("click", function () { setMenu(button.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (event) { if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") { setMenu(false); button.focus(); } });
    menu.addEventListener("click", function (event) { if (event.target.closest("a")) setMenu(false); });
  }

  // The header takes the colour of the sky behind it, and the phone bar waits until the first screen has passed.
  var top = one(".top"), bar = one(".mobile-bar"), hero = one(".hero"), skies = all("main > :not(.skyline), .skyline > li, .acts, .scene[data-clear], footer"), under = [];
  if (top && skies.length && window.IntersectionObserver) {
    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { under[skies.indexOf(entry.target)] = entry.isIntersecting; });
      var sky = skies[under.lastIndexOf(true)];
      if (sky && sky.matches(".acts.on")) sky = sky.closest(".film");
      if (!sky) return;
      top.dataset.sky = sky.dataset.sky || "day";
      top.classList.toggle("solid", !sky.hasAttribute("data-clear"));
      if (sky.dataset.tint) top.style.setProperty("--tint", sky.dataset.tint); else top.style.removeProperty("--tint");
    }, {rootMargin: "-38px 0px -95% 0px"});
    skies.forEach(function (section) { watch.observe(section); });
    if (bar && hero) new IntersectionObserver(function (entries) { bar.classList.toggle("away", entries[0].isIntersecting && !document.documentElement.classList.contains("moved")); }).observe(hero);
  }

  // Dates: show a first free day only while it is true, and move the sunnah days forward by themselves.
  var now = new Date(), pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var today = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  all("[data-free]").forEach(function (el) {
    var age = (new Date(today) - new Date(el.dataset.checked)) / 864e5;
    if (el.dataset.free >= today && age >= 0 && age < 3) el.hidden = false;
  });
  var say = function (iso) { return new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", {weekday: "short", day: "numeric", month: "short", timeZone: "UTC"}).replace(",", ""); };
  all("[data-sunnah]").forEach(function (box) {
    var next = JSON.parse(box.dataset.sunnah).filter(function (row) { return row[3] >= today; })[0];
    if (!next) { box.hidden = true; return; }
    Array.prototype.forEach.call(box.querySelectorAll("time"), function (el, i) { el.dateTime = next[i + 1]; el.textContent = say(next[i + 1]); });
    Array.prototype.forEach.call(box.querySelectorAll("[data-month]"), function (el) { el.textContent = next[0]; });
  });
  all("tr[data-last]").forEach(function (row) { if (row.dataset.last < today) row.hidden = true; });
  all("[data-until]").forEach(function (el) { if (el.dataset.until < today) el.hidden = true; });
})();
