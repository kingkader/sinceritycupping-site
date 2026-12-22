import {sunnah, shortDate, plainDate, ext, link} from "../lib/kit.mjs";
import {row, table, moons, closing, next, qa, checkedLine} from "../lib/parts.mjs";

const [now] = sunnah.months;
const [a] = now.slice(1);
const cell = (iso) => `<time datetime="${iso}">${shortDate(iso)} <span>${iso.slice(0, 4)}</span></time>`;
/** The years and the last month come from the dates themselves, so next year's dates can simply be added. */
const last = sunnah.months.at(-1)[3], until = plainDate(last).replace(/^\d+ /, ""), year = last.slice(0, 4);
export const UNTIL = until;
const ramadan = sunnah.months.find(([name]) => name.startsWith("Ramadan"));
export default {
  route: "/sunnah-days/", file: "sunnah-days/index.html", crumb: "Sunnah days", sky: "night",
  title: `Sunnah Days for Hijama ${year} | 17th, 19th and 21st, UK dates`,
  description: `The sunnah days for hijama are the 17th, 19th and 21st of the Islamic month. UK dates from ${plainDate(a)} to ${until} in one table, with a calendar file.`,
  guide: {headline: "Sunnah days for hijama", published: "2026-12-22", sources: [["Sunan Abi Dawud 3861", "https://sunnah.com/abudawud:3861"], ["Sahih al-Bukhari 5696", "https://sunnah.com/bukhari:5696"]]},
  main: `
<section class="head moonhead" data-sky="night" data-clear>
<div class="head-in"><h1>Sunnah days for hijama</h1>
<p class="lead">They are the 17th, 19th and 21st of the Islamic month. Every UK date to ${until} is in the table below.</p></div>
${moons({lazy: false})}
</section>
<div class="wrap rows">
${row(`Every date to ${until}`, `${table({caption: "Sunnah days for hijama, as UK dates", cls: "dates", head: ["Islamic month", "17th", "19th", "21st"], rows: sunnah.months.map(([name, x, y, z]) => ({attrs: `data-last="${z}"`, cells: [name.replace(/^(.+) (?=\d)/, `<span class="nb">$1</span> `), cell(x), cell(y), cell(z)]}))})}
<p><a class="btn line" href="/sunnah-days.ics" download>Add them all to your calendar</a></p>
<p>We work these out with the <span class="nb">Umm al-Qura</span> calendar. If your mosque follows a local sighting of the moon, your dates may be one day different.</p>`)}
${row("Booking one of these days", `<p>Look at the live times on Fresha for the date you want. Not everyone works on every date, so book early if the day matters to you.</p><p>Each date in the table ends at sunset. In winter that is before we close, so choose an earlier time.</p><p>${link("/womens-hijama/", "Book for women")}</p><p>${link("/mens-hijama/", "Book for men")}</p>`)}
${row("Where the days come from", `<p>A hadith in Sunan Abi Dawud names the 17th, 19th and 21st for cupping (${ext("https://sunnah.com/abudawud:3861", "3861")}, graded hasan by al-Albani).</p><p>The Prophet ﷺ also named cupping among the best of treatments (Sahih <span class="nb">al-Bukhari</span> ${ext("https://sunnah.com/bukhari:5696", "5696")}).</p>`)}
${row("People also ask", qa([
    ["Do I have to wait for a sunnah day?", ["No. Hijama is allowed on any day. Choose the day that suits you."]],
    ["Do the days start at sunset?", ["Yes. Each day starts at sunset the evening before, and ends at sunset on the date shown.", "In winter the sun sets before we close. If the day matters to you, book a time before sunset."]],
    ["What about Ramadan?", [`Three of these dates fall in Ramadan: ${shortDate(ramadan[1])}, ${shortDate(ramadan[2])} and ${shortDate(ramadan[3])} ${ramadan[3].slice(0, 4)}.`, "We ask you to drink water before hijama, and to eat and drink after it. You cannot do that while you are fasting. So talk to us before you book, and ask your own imam about the fast."]],
    ["I am not Muslim. Do these days matter for me?", ["No. Book any day you like."]],
  ]) + checkedLine("2026-12-22"))}
</div>
${next([["/articles/how-to-prepare-for-hijama/", "How to prepare", "Food, water and what to wear"], ["/womens-hijama/", "Women", "Aisha, Leah and Fatuma"], ["/mens-hijama/", "Men", "Abu Layla"]])}
${closing({title: "Choose your day."})}`,
};
