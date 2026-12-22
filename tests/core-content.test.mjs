import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {anchors, clinicId, data, everyPage, guides, headingOf, isoDate, mainOf, metaDescription, nccih, nodesOfType, origin, page, plainDate, read, routes, schemaNodes, shellOf, titleOf, visibleText} from "./helpers.mjs";

const business = data("business");
const reviews = data("reviews");
const fresha = (service, person = "") => `https://www.fresha.com/book-now/sincerity-ruqyah-centre-en3ghpfz/services?lid=1080569&oiid=sv%3A${service}&share=true&pId=1024551${person && `&eid=${person}`}`;
const menu = [["Women", "/womens-hijama/"], ["Men", "/mens-hijama/"], ["Prices", "/services/"], ["First visit", "/first-visit/"], ["Sunnah days", "/sunnah-days/"], ["Find us", "/contact/"]];

test("business data exposes the generic selector and four exact services", () => {
  assert.equal(business.bookingUrl, "/#book");
  assert.deepEqual(business.services, [
    {audience: "Women", name: "Women's wet cupping", price: "£45", durationMinutes: 45, bookingUrl: fresha("15058937"), id: "women-10", cups: "Up to 10 cups"},
    {audience: "Men", name: "Men's wet cupping", price: "£45", durationMinutes: 40, bookingUrl: fresha("14524918"), id: "men-10", cups: "Up to 10 cups"},
    {audience: "Women", name: "Full body cupping", price: "£80", durationMinutes: 90, bookingUrl: fresha("15623186"), id: "women-full"},
    {audience: "Men", name: "Full body cupping", price: "£80", durationMinutes: 80, bookingUrl: fresha("15623194"), id: "men-full"},
  ]);
});

test("review numbers live in one dated file, and the business data only points to it", () => {
  assert.deepEqual(business.rating, {source: "data/reviews.json"});
  assert.match(reviews.checked, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(Object.keys(reviews).sort(), ["aisha-mejri", "checked", "fatuma", "google"]);
  for (const [name, {score, count, url}] of Object.entries(reviews).filter(([key]) => key !== "checked")) {
    assert.match(score, /^[1-5]\.\d$/, `${name}: score`);
    assert.ok(Number.isInteger(count) && count > 0, `${name}: count`);
    assert.match(url, /^https:\/\/www\.(?:google|fresha)\.com\//, `${name}: link`);
  }
});

test("every review number on the site equals that file, and its page links to the source", () => {
  const sources = Object.fromEntries(Object.entries(reviews).filter(([key]) => key !== "checked").map(([key, value]) => [value.count, {key, ...value}]));
  const owner = {Aisha: "aisha-mejri", Fatuma: "fatuma", "Our clinic": "google"};
  const found = new Set();
  for (const {file, source} of everyPage()) {
    const text = visibleText(source);
    const claims = [
      ...[...text.matchAll(/\b(\d+) reviews\b/g)].map((match) => [match[1]]),
      ...[...text.matchAll(/\b(\d\.\d) from (\d+) reviews\b/g)].map((match) => [match[2], match[1]]),
      ...[...text.matchAll(/\b(\d+) reviews for her on Fresha ?\. The average is (\d\.\d) out of 5/g)].map((match) => [match[1], match[2]]),
      ...[...text.matchAll(/\b(\d+) reviews on Fresha ?, with an average of (\d\.\d) out of 5/g)].map((match) => [match[1], match[2]]),
      ...[...text.matchAll(/\b(\d+) reviews for Aisha and (\d+) for Fatuma\b/g)].flatMap((match) => [[match[1], null, "aisha-mejri"], [match[2], null, "fatuma"]]),
      ...[...text.matchAll(/\b(Aisha|Fatuma|Our clinic)(?:, for women)?: (\d\.\d) from (\d+) reviews\b/g)].map((match) => [match[3], match[2], owner[match[1]]]),
    ];
    for (const [count, score, key] of claims) {
      const record = sources[count];
      assert.ok(record, `${file}: ${count} reviews is not in data/reviews.json`);
      if (score) assert.equal(score, record.score, `${file}: wrong score for ${record.key}`);
      if (key) assert.equal(record.key, key, `${file}: ${count} reviews belong to ${record.key}, not to ${key}`);
      assert.ok(anchors(source).some(({href}) => href === record.url), `${file}: shows ${record.key} reviews without a link to them`);
      found.add(record.key);
    }
    // A score may never stand on a page without the number of reviews behind it.
    for (const [score] of text.matchAll(/\b[0-5]\.\d\b/g)) assert.ok(claims.some((claim) => claim[1] === score), `${file}: ${score} stands without its number of reviews`);
    if (claims.length) assert.ok(text.includes(`Review numbers checked on ${plainDate(reviews.checked)}.`), `${file}: review numbers need the date they were read`);
  }
  assert.deepEqual([...found].sort(), ["aisha-mejri", "fatuma", "google"]);
});

// The owner approved two quotes. On 22 December 2026 only this one could still be read where it was written: her review on Google. Her sentence goes on after
// "experience", so ours must end with "…". The other one was no longer on Google, so it may not be used.
test("only the one quote people can still read for themselves is used, word for word, with its name and a link to its source", () => {
  let quotes = 0;
  for (const {file, source} of everyPage()) {
    for (const [figure, words] of source.matchAll(/<figure><blockquote>([\s\S]*?)<\/blockquote>[\s\S]*?<\/figure>/g)) {
      assert.equal(visibleText(words), "“The room was clean with a lock on the door. I found it to be a relaxing experience…”", `${file}: unknown quote`);
      const credit = figure.match(/<figcaption>[\s\S]*?<\/figcaption>/)[0];
      assert.equal(visibleText(credit), "NudratB, on Google", `${file}: wrong name on a quote`);
      assert.deepEqual(anchors(credit).map(({href}) => href), [reviews.google.url], `${file}: a quote without a link to its source`);
      quotes += 1;
    }
    assert.equal((source.match(/<blockquote/g) ?? []).length, (source.match(/<figure><blockquote>/g) ?? []).length, `${file}: a quote without a name`);
    assert.doesNotMatch(visibleText(source), /the best I had|painless|unedited/i, `${file}: a quote that may not be used`);
  }
  assert.equal(quotes, 2);
});

test("every page carries the same six menu links, and marks only the current one", () => {
  for (const {file, source} of everyPage()) {
    const nav = source.match(/<nav class="menu"[\s\S]*?<\/nav>/)?.[0];
    assert.ok(nav, `${file}: no menu`);
    assert.deepEqual(anchors(nav).map(({text, href}) => [text, href]), menu, `${file}: menu`);
    const route = `/${file.replace(/index\.html$/, "")}`;
    const current = anchors(shellOf(source).header).concat(anchors(shellOf(source).footer)).filter(({tag}) => /aria-current="page"/.test(tag)).map(({href}) => href);
    assert.deepEqual([...new Set(current)], current.length ? [route] : [], `${file}: marks another page as current`);
    if (menu.some(([, href]) => href === route)) assert.ok(current.length > 0, `${file}: does not mark itself in the menu`);
  }
});

test("every page stays reachable from the menu or the footer", () => {
  const {header, footer} = shellOf(page("/"));
  const linked = new Set([...anchors(header), ...anchors(footer)].map(({href}) => href.replace(/#.*$/, "")));
  for (const route of routes.filter((item) => item !== "/" && item !== "/articles/how-to-prepare-for-hijama/")) assert.ok(linked.has(route), `${route} is not linked from the menu or footer`);
  assert.ok(anchors(page("/blog/")).some(({href}) => href === "/articles/how-to-prepare-for-hijama/"));
});

test("contact publishes the same daily opening hours visibly and in metadata", () => {
  const contact = page("/contact/");
  const table = contact.match(/<table\b[\s\S]*?<\/table>/i)?.[0];
  assert.ok(table, "missing contact opening-hours table");
  assert.match(table, /<caption>[^<]*opening hours[^<]*<\/caption>/i);
  assert.match(table, /<th\s+scope="row"[^>]*>Monday to Friday<\/th><td[^>]*>10:00–19:00<\/td>/i);
  assert.match(table, /<th\s+scope="row"[^>]*>Saturday and Sunday<\/th><td[^>]*>10:00–20:30<\/td>/i);

  const [clinic] = nodesOfType(contact, "HealthAndBeautyBusiness");
  assert.deepEqual(clinic.openingHoursSpecification.map(({dayOfWeek, opens, closes}) => ({dayOfWeek, opens, closes})), [
    {dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "10:00", closes: "19:00"},
    {dayOfWeek: ["Saturday", "Sunday"], opens: "10:00", closes: "20:30"},
  ]);
});

test("contact gives the address, directions, phone, WhatsApp and email as plain links", () => {
  const contact = page("/contact/");
  const main = mainOf(contact);
  const links = anchors(main);
  assert.match(headingOf(contact), /330 Streatham High Road/);
  assert.match(visibleText(main), /London SW16 6HH/);
  assert.ok(links.some(({href, text}) => text === "Open directions in Google Maps" && href === business.googleMapsUrl));
  assert.ok(links.some(({href, text}) => href === "tel:+447552540000" && text.includes("07552 540000")));
  assert.ok(links.some(({href}) => href.startsWith("https://wa.me/447552540000")));
  assert.ok(links.some(({href, text}) => href === "mailto:sincerityruqyah@gmail.com" && text.includes("sincerityruqyah@gmail.com")));
  assert.match(contact, /id="accessibility"/);
});

test("no page asks for personal details, so the privacy notice's “no forms” stays true", () => {
  for (const {file, source} of everyPage()) assert.doesNotMatch(source, /<(?:form|input|textarea|select|iframe)\b/i, `${file}: form field or embedded page`);
  assert.match(visibleText(page("/privacy/")), /This website has no forms and no database/);
});

test("every page carries the care line, the welcome and the independent source", () => {
  for (const {file, source} of everyPage()) {
    const {footer} = shellOf(source);
    const text = visibleText(footer);
    assert.match(text, /People of every faith and background are welcome\./, `${file}: welcome`);
    assert.match(text, /Cupping is complementary care and is not a replacement for medical advice, diagnosis or treatment\./, `${file}: care line`);
    assert.ok(anchors(footer).some(({href}) => href === nccih), `${file}: independent source`);
    assert.doesNotMatch(source, /"aggregateRating"/, `${file}: rating in structured data`);
  }
});

test("the safety page names the risks and who should ask a doctor first, with its sources", () => {
  const safe = page("/is-hijama-safe/");
  const text = visibleText(mainOf(safe));
  for (const words of [
    "It is not free of risk", "you are pregnant", "blood-thinning medicine", "bleeding disorder", "severe anaemia", "having chemotherapy", "you have diabetes", "you have a pacemaker", "skin infection or open wound", "scars", "burns", "infection",
    "hepatitis B and C", "Research is limited", "we make no medical promises", "Do not stop or change any treatment or medicine because of cupping",
  ]) assert.ok(text.includes(words), `safety page lost: ${words}`);
  assert.ok(anchors(mainOf(safe)).some(({href}) => href === nccih));
});

test("the team page and every booking list match the team data", () => {
  const about = page("/about/");
  const lists = {Women: ["/", "/womens-hijama/"], Men: ["/", "/mens-hijama/"]};
  assert.deepEqual(business.practitioners.map(({short, years, servesAudience}) => [short, years, servesAudience]), [["Mona", 20, "Women"], ["Aisha", 20, "Women"], ["Leah", 15, "Women"], ["Fatuma", 5, "Women"], ["Abu Layla", 10, "Men"]]);
  for (const person of business.practitioners) {
    const block = about.match(new RegExp(`<section class="one" id="${person.id}">[\\s\\S]*?</section>`))?.[0];
    assert.ok(block, `${person.name}: missing on the team page`);
    assert.ok(visibleText(block).includes(`${person.years} years’ experience. For ${person.servesAudience.toLowerCase()}.`), `${person.name}: years or audience`);
    const service = person.servesAudience === "Women" ? "15058937" : "14524918";
    assert.ok(anchors(block).some(({href}) => href === fresha(service, person.freshaId)), `${person.name}: booking link`);
    for (const route of lists[person.servesAudience]) assert.ok(anchors(page(route)).some(({href, text}) => href === fresha(service, person.freshaId) && text.includes(person.short) && text.includes(`${person.years} years’ experience`)), `${person.name}: ${route}`);
  }
  assert.match(visibleText(about), /every faith and background/i);
});

test("nobody can be sent to the wrong service: each personal link pairs with that person's own service", () => {
  const audience = new Map(business.practitioners.map(({freshaId, servesAudience}) => [freshaId, servesAudience]));
  const services = new Map(business.services.map(({bookingUrl, audience: who}) => [new URL(bookingUrl).searchParams.get("oiid"), who]));
  let personal = 0;
  for (const {file, source} of everyPage()) {
    for (const {href} of anchors(source).filter((link) => link.href.startsWith("https://www.fresha.com/book-now/"))) {
      const {searchParams, pathname} = new URL(href);
      assert.equal(pathname, "/book-now/sincerity-ruqyah-centre-en3ghpfz/services", `${file}: ${href}`);
      assert.deepEqual([searchParams.get("lid"), searchParams.get("pId"), searchParams.get("share")], ["1080569", "1024551", "true"], `${file}: ${href}`);
      const who = services.get(searchParams.get("oiid"));
      assert.ok(who, `${file}: unknown service ${href}`);
      if (!searchParams.has("eid")) continue;
      assert.equal(audience.get(searchParams.get("eid")), who, `${file}: ${href}`);
      personal += 1;
    }
  }
  assert.ok(personal >= 12);
});

test("the women's page books women only, and the men's page books men only", () => {
  const ids = (route) => new Set([...mainOf(page(route)).matchAll(/oiid=sv%3A(\d+)/g)].map((match) => match[1]));
  assert.deepEqual(ids("/womens-hijama/"), new Set(["15058937", "15623186"]));
  assert.deepEqual(ids("/mens-hijama/"), new Set(["14524918", "15623194"]));
});

test("privacy and not-found pages keep a single top-level heading", () => {
  for (const relativePath of ["privacy/index.html", "404.html"]) {
    const source = read(relativePath);
    assert.equal((source.match(/<h1\b/gi) ?? []).length, 1, `wrong H1 count in ${relativePath}`);
    assert.match(source.match(/<h[1-6]\b/i)?.[0] ?? "", /<h1\b/i, `first heading is not H1 in ${relativePath}`);
  }
});

test("prices presents each exact service only with its matching booking route", () => {
  const services = page("/services/");
  assert.match(services, /id="booking-options"/);
  for (const service of business.services) {
    const row = services.match(new RegExp(`<li id="${service.id}">[\\s\\S]*?</li>`))?.[0];
    assert.ok(row, `missing row for ${service.id}`);
    assert.match(visibleText(row), new RegExp(`^${service.price} .*for ${service.audience.toLowerCase()} ${service.durationMinutes} minutes`));
    if (service.cups) assert.ok(visibleText(row).includes(service.cups.toLowerCase()));
    assert.deepEqual(anchors(row).map(({href}) => href), [service.bookingUrl], `wrong booking route for ${service.id}`);
  }
});

test("our own prices are always £45 or £80", () => {
  for (const {file, source} of everyPage()) {
    const text = visibleText(source).replace(/£45–£80/g, "");
    const others = [...text.matchAll(/£\d+/g)].map(([amount]) => amount).filter((amount) => !["£45", "£80"].includes(amount));
    assert.deepEqual(others, file === "services/index.html" ? ["£40", "£55", "£70", "£100"] : [], `${file}: unexpected price`);
  }
  assert.match(visibleText(page("/services/")), /four London hijama clinics on \d{1,2} [A-Z][a-z]+ \d{4}\. A standard session was £40 to £55\. Longer sessions were £70 to £100\./);
});

test("generic booking actions route to a selector", () => {
  for (const {file, source} of everyPage()) {
    const shell = Object.values(shellOf(source)).flatMap(anchors);
    const generic = shell.filter(({text}) => /^Book(?: now| an appointment)?$/i.test(text));
    assert.ok(generic.length >= 2, `missing generic booking action in ${file}`);
    for (const {href} of shell) assert.doesNotMatch(href, /oiid=sv%3A\d+/i, `service-specific shell route in ${file}`);
    // These three pages are already about one session or one group, so Book stays there and nobody is asked twice. Every other page uses the choice on the home page.
    const own = ["/full-body-cupping/", "/womens-hijama/", "/mens-hijama/"].find((route) => file === `${route.slice(1)}index.html`);
    const selector = own ? `${own}#book` : "/#book";
    for (const {href} of generic) assert.equal(href, selector, `unsafe generic booking route in ${file}`);
  }
  const service = (id) => business.services.find((item) => item.id === id);
  const bookingOn = (route) => {
    const section = page(route).match(/<section class="last" id="book"[\s\S]*?<\/section>/)?.[0];
    assert.ok(section, `${route} has no booking section of its own`);
    return anchors(section).filter(({href}) => /fresha\.com/.test(href)).map(({text, href}) => [text, href]);
  };
  assert.deepEqual(bookingOn("/full-body-cupping/"), [
    ["Book for women £80 · 90 minutes", service("women-full").bookingUrl],
    ["Book for men £80 · 80 minutes", service("men-full").bookingUrl],
  ]);
  assert.deepEqual(bookingOn("/womens-hijama/"), [["See times for women £45 · up to 10 cups", service("women-10").bookingUrl]]);
  assert.deepEqual(bookingOn("/mens-hijama/"), [["See times for men £45 · up to 10 cups", service("men-10").bookingUrl]]);
});

test("guides use the clinic as author, with no unproven review credit", () => {
  for (const route of guides) {
    const source = page(route);
    const [article, ...more] = nodesOfType(source, "Article");
    assert.ok(article && !more.length, `${route}: needs one Article record`);
    assert.deepEqual(article.author, {"@id": clinicId});
    assert.deepEqual(article.publisher, {"@id": clinicId});
    for (const field of ["contributor", "reviewedBy", "editor"]) assert.equal(field in article, false, `${route}: ${field}`);
    const checked = visibleText(mainOf(source)).match(/Written by Sincerity Cupping Clinic\. Last checked (\d{1,2} [A-Z][a-z]+ \d{4})/)?.[1];
    assert.ok(checked, `${route}: who wrote it and when`);
    assert.ok(isoDate(checked) <= data("page-modified")[route], `${route}: checked on ${checked}, after the date stored for the page`);
  }
  for (const {file, source} of everyPage()) {
    assert.doesNotMatch(visibleText(source), /\b(?:Clinic review|(?:Medically )?Reviewed) by\b/i, `unverified review credit in ${file}`);
    assert.doesNotMatch(source, /"name"\s*:\s*(?:""|null)/, `empty schema name in ${file}`);
    assert.doesNotMatch(source, /Tirmidhi\s*2051/i, `weak citation in ${file}`);
  }
});

test("each page says the same thing to Google, to social apps and in its structured data", () => {
  const seen = {title: new Map(), description: new Map(), heading: new Map()};
  for (const route of routes) {
    const source = page(route);
    const [title, description, heading] = [titleOf(source), metaDescription(source), headingOf(source)];
    const record = schemaNodes(source).find((node) => node["@id"] === `${origin}${route}#page`);
    assert.ok(record, `${route}: no page record`);
    assert.equal(record.name, title, `${route}: title`);
    assert.equal(record.description, description, `${route}: description`);
    for (const node of nodesOfType(source, "Article")) assert.equal(node.description, description, `${route}: guide description`);
    for (const tag of ["og:title", "og:description"]) {
      const content = source.match(new RegExp(`<meta property="${tag}" content="([^"]*)">`))?.[1].replaceAll("&amp;", "&").replaceAll("&quot;", '"');
      assert.equal(content, tag === "og:title" ? title : description, `${route}: ${tag}`);
    }
    for (const [name, value] of Object.entries({title, description, heading})) {
      assert.equal(seen[name].has(value), false, `${route} and ${seen[name].get(value)} share one ${name}`);
      seen[name].set(value, route);
    }
  }
});

test("links encode query-string separators", () => {
  const unescapedQuerySeparator = /<a\b[^>]*\bhref="[^"]*&(?!amp;|quot;|apos;|lt;|gt;|#\d+;|#x[\da-f]+;)[^"]*"/i;
  for (const {file, source} of everyPage()) assert.equal(source.match(unescapedQuerySeparator)?.[0], undefined, `unescaped link query in ${file}`);
});

test("the Guides page introduces its list in order and lists every guide once", () => {
  const blog = page("/blog/");
  const list = anchors(blog.match(/<div class="wrap guides">[\s\S]*?<\/div>/)?.[0] ?? "").map(({href}) => href);
  assert.deepEqual([...list].sort(), [...guides, "/full-body-cupping/"].sort());
  assert.match(titleOf(blog), /hijama/i);
  assert.deepEqual([...blog.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1])).slice(0, 2), [1, 2]);
});

test("headings step down one level at a time on every page", () => {
  for (const {file, source} of everyPage()) {
    let before = 0;
    for (const [, level] of source.matchAll(/<h([1-6])\b/gi)) {
      assert.ok(Number(level) <= before + 1, `${file}: h${level} straight after h${before}`);
      before = Number(level);
    }
  }
});

test("the owner's standing decisions hold: no Medina line, no photo of a person, and only our own drawings", () => {
  for (const {file, source} of everyPage()) {
    assert.doesNotMatch(source, /\bMad(?:i|ee)nah?\b|\bMedinah?\b/i, `${file}: Medina line`);
    for (const [image] of source.matchAll(/<img\b[^>]*>/gi)) assert.match(image, /src="\/assets\/img\/(?:mark\.svg|(?:night|sunset|cups|dawn)-wide\.webp|(?:sky|phase|act)-\d\d\.webp)"/, `${file}: picture outside our own drawings: ${image}`);
  }
  assert.equal(fs.readdirSync(new URL("../assets/img/", import.meta.url)).some((name) => /\.(?:jpe?g|png)$/i.test(name) && name !== "share.jpg"), false);
});
