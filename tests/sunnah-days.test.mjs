// Every sunnah day on the website, checked against the Umm al-Qura calendar that comes with Node.
import assert from "node:assert/strict";
import test from "node:test";
import {data, mainOf, origin, page, read, visibleText} from "./helpers.mjs";

const {months, calendar} = data("sunnah-days");
const names = ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha’ban", "Ramadan", "Shawwal", "Dhu al-Qa’dah", "Dhu al-Hijjah"];
const reader = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC"});
const islamic = (iso) => {
  const part = Object.fromEntries(reader.formatToParts(new Date(`${iso}T12:00:00Z`)).map(({type, value}) => [type, value]));
  return {day: Number(part.day), month: `${names[Number(part.month) - 1]} ${part.year.replace(/\D/g, "")}`};
};
const nextDay = (iso) => new Date(Date.parse(`${iso}T00:00:00Z`) + 864e5).toISOString().slice(0, 10);
const compact = (iso) => iso.replaceAll("-", "");
const everyDate = months.flatMap(([month, ...dates]) => dates.map((iso, i) => ({iso, month, day: [17, 19, 21][i]})));

test("the calendar used for checking is really Umm al-Qura", () => {
  assert.equal(calendar, "Umm al-Qura");
  assert.equal(reader.resolvedOptions().calendar, "islamic-umalqura");
  assert.deepEqual(islamic("2027-02-08"), {day: 1, month: "Ramadan 1448"});
});

test("every sunnah day is the 17th, 19th or 21st of the month it names, and no month is missing", () => {
  assert.ok(months.length >= 12, "a year of dates");
  for (const {iso, month, day} of everyDate) assert.deepEqual(islamic(iso), {day, month}, iso);
  for (let i = 1; i < months.length; i += 1) {
    const [name, year] = months[i - 1][0].match(/^(.*) (\d+)$/).slice(1);
    const at = names.indexOf(name);
    assert.equal(months[i][0], at === 11 ? `${names[0]} ${Number(year) + 1}` : `${names[at + 1]} ${year}`, "months must follow each other");
  }
});

test("the page shows every date once in its table, with the right weekday", () => {
  const table = page("/sunnah-days/").match(/<table class="dates">[\s\S]*?<\/table>/)[0];
  const cells = [...table.matchAll(/<time datetime="([^"]+)">([\s\S]*?)<\/time>/g)].map(([, iso, words]) => [iso, visibleText(words)]);
  const weekday = new Intl.DateTimeFormat("en-GB", {weekday: "short", timeZone: "UTC"});
  const month = new Intl.DateTimeFormat("en-US", {month: "short", timeZone: "UTC"});
  assert.deepEqual(cells, everyDate.map(({iso}) => {
    const date = new Date(`${iso}T12:00:00Z`);
    return [iso, `${weekday.format(date)} ${date.getUTCDate()} ${month.format(date)} ${date.getUTCFullYear()}`];
  }));
  assert.deepEqual([...table.matchAll(/<tr data-last="([^"]+)"/g)].map(([, iso]) => iso), months.map((row) => row[3]), "a month is hidden only after its 21st");
  const text = visibleText(mainOf(page("/sunnah-days/")));
  assert.match(text, /If your mosque follows a local sighting of the moon, your dates may be one day different\./);
  // In winter the clinic closes hours after sunset, so the page may never let someone book the wrong Islamic day.
  assert.match(text, /Each date in the table ends at sunset\. In winter that is before we close, so choose an earlier time\./);
  assert.match(text, /Each day starts at sunset the evening before, and ends at sunset on the date shown\./);
});

test("home and the dates page open on the first month in the list, with the whole list for later", () => {
  for (const route of ["/", "/sunnah-days/"]) {
    const box = page(route).match(/<div class="moons" data-sunnah='([^']*)'>([\s\S]*?)<\/div>\s*<\/div>/);
    assert.ok(box, `${route}: no moons`);
    assert.deepEqual(JSON.parse(box[1].replaceAll("&#39;", "'")), months, `${route}: list for later`);
    assert.deepEqual([...box[2].matchAll(/<time datetime="([^"]+)"/g)].map(([, iso]) => iso), months[0].slice(1), `${route}: first three`);
    // A program that reads the page without its styles sees hidden words too. site.js writes them once they are true.
    assert.equal([...box[2].matchAll(/<em data-gone hidden><\/em>/g)].length, 3, `${route}: the place for "This one has passed" must start empty`);
    assert.doesNotMatch(page(route), /has passed/, `${route}: a coming date may not say it has passed`);
  }
});

test("where the heading stands above the table of dates, it scrolls away and never lies over them", () => {
  const css = read("assets/css/style.css");
  const width = css.match(/@media \(max-width:([\d.]+rem)\)\{\.row:has\(\.dates\)\{grid-template-columns:minmax\(0,1fr\)\}\}/)?.[1];
  assert.ok(width, "on a laptop the table of dates no longer has the whole width");
  const follows = css.indexOf(".row h2{position:sticky"), stays = css.indexOf(`@media (max-width:${width}){.row:has(.dates) h2{position:static}}`);
  assert.ok(follows > 0 && stays > follows, "at the same widths the heading would follow the reader and cover the dates");
});

test("the calendar file holds the same days, in the form phones and computers accept", () => {
  const source = read("sunnah-days.ics");
  assert.ok(source.endsWith("\r\n") && !/(?<!\r)\n/.test(source), "every line must end with CRLF");
  for (const line of source.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, `line too long: ${line}`);
  const lines = source.replace(/\r\n[ \t]/g, "").split("\r\n").filter(Boolean);
  assert.equal(lines[0], "BEGIN:VCALENDAR");
  assert.equal(lines.at(-1), "END:VCALENDAR");
  const events = lines.join("\n").split("BEGIN:VEVENT\n").slice(1).map((block) => Object.fromEntries(block.split("\nEND:VEVENT")[0].split("\n").map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1)])));
  assert.equal(events.length, everyDate.length);
  assert.equal(new Set(events.map(({UID}) => UID)).size, events.length, "each event needs its own id");
  events.forEach((event, i) => {
    const {iso, month, day} = everyDate[i];
    assert.equal(event["DTSTART;VALUE=DATE"], compact(iso));
    assert.equal(event["DTEND;VALUE=DATE"], compact(nextDay(iso)), "an all-day event ends the next day");
    assert.equal(event.SUMMARY, `Sunnah day for hijama: ${day === 21 ? "21st" : `${day}th`} of ${month}`);
    assert.equal(event.LOCATION, "Sincerity Cupping Clinic\\, 330 Streatham High Rd\\, London SW16 6HH");
    assert.ok(event.DESCRIPTION.includes(`${origin}/#book`));
    assert.match(event.DTSTAMP, /^\d{8}T\d{6}Z$/);
  });
});
