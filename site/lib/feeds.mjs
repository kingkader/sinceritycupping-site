// Files for machines, made from the same pages and data as the website: sitemap, calendar and the two text files for AI assistants.
import {biz, reviews, sunnah, travel, buses, hours, closedDay, ORIGIN, plainDate} from "./kit.mjs";

const listed = (pages) => pages.filter((page) => !page.noindex);
const raw = (text) => text.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

export const sitemap = (pages) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed(pages).map((page) => `  <url><loc>${ORIGIN}${page.route}</loc><lastmod>${page.modified}</lastmod></url>`).join("\n")}
</urlset>
`;

/** Every sunnah day as an all-day event. Lines are folded at 73 bytes and end with CRLF, as the calendar standard asks. */
export const calendar = () => {
  const day = (iso, add = 0) => new Date(Date.parse(`${iso}T00:00:00Z`) + add * 864e5).toISOString().slice(0, 10).replace(/-/g, "");
  const safe = (text) => text.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1");
  const fold = (line) => { const out = []; let part = ""; for (const letter of line) { if (Buffer.byteLength(part + letter) > (out.length ? 72 : 73)) { out.push(part); part = ""; } part += letter; } return [...out, part].join("\r\n "); };
  const events = sunnah.months.flatMap(([month, ...dates]) => dates.map((iso, i) => [
    "BEGIN:VEVENT",
    `UID:sunnah-day-${iso}@sinceritycupping.co.uk`,
    `DTSTAMP:${day(sunnah.made)}T000000Z`,
    `DTSTART;VALUE=DATE:${day(iso)}`,
    `DTEND;VALUE=DATE:${day(iso, 1)}`,
    `SUMMARY:${safe(`Sunnah day for hijama: ${["17th", "19th", "21st"][i]} of ${month}`)}`,
    `DESCRIPTION:${safe(`Umm al-Qura calendar. Your mosque may differ by one day. Book at ${ORIGIN}/#book`)}`,
    `LOCATION:${safe(`${biz.name}, ${biz.address.street}, ${biz.address.locality} ${biz.address.postcode}`)}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ]));
  return `${["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sincerity Cupping Clinic//Sunnah days for hijama//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Sunnah days for hijama", ...events.flat(), "END:VCALENDAR"].map(fold).join("\r\n")}\r\n`;
};

const facts = () => {
  const see = (audience) => biz.practitioners.filter((p) => p.servesAudience === audience).map((p) => `${p.name} (${p.years} years of experience)`).join(", ");
  return `- Name: ${biz.name}
- What it is: a hijama (wet cupping) clinic in Streatham, South London
- Address: ${biz.address.street}, ${biz.address.locality} ${biz.address.postcode}, United Kingdom, inside Sincerity Ruqyah Centre
- Part of: ${biz.centre.name} (${biz.centre.url}). ${biz.name} is a trading name of the centre, run by ${biz.company.legalName}, company number ${biz.company.number}
- Phone, for cupping: ${biz.phone}
- WhatsApp: ${biz.whatsappUrl}
- Opening hours: ${hours.map((g) => `${g.label} ${g.time}`).join(", ")}. Closed only on ${closedDay}: bank holidays and New Year are normal days
- Nearest station: ${travel.station}, about two minutes' walk. Buses at the stop: ${buses()}
- Women see women: ${see("Women")}
- Men see men: ${see("Men")}
- Reviews, read on ${plainDate(reviews.checked)}: ${reviews.google.score} on Google from ${reviews.google.count} reviews; Aisha ${reviews["aisha-mejri"].score} from ${reviews["aisha-mejri"].count} and Fatuma ${reviews.fatuma.score} from ${reviews.fatuma.count} on Fresha
- Booking: online through Fresha, where the clinic is listed as Sincerity Ruqyah Centre. Start at ${ORIGIN}/#book
- One clinic only. It has no other branches. Every appointment is at this address
- People of every faith and background are welcome`;
};
const prices = () => biz.services.map((s) => `- ${s.audience}: ${s.name} — ${s.price}, ${s.durationMinutes} minutes${s.cups ? ` (${s.cups.toLowerCase()})` : ""}. Book: ${s.bookingUrl}`).join("\n");
const BOUNDARY = "Cupping is complementary care and is not a replacement for medical advice, diagnosis or treatment. We make no medical promises. Independent safety information: https://www.nccih.nih.gov/health/cupping";

export const llms = (pages) => `# ${biz.name}
> Hijama (wet cupping) for women and men at ${biz.address.street}, Streatham, South London. Women see women and men see men. £45 for up to 10 cups, £80 for full body.

## Key facts
${facts()}

## Prices
${prices()}

## Pages
${listed(pages).map((page) => `- [${raw(page.crumb || "Home")}](${ORIGIN}${page.route}): ${page.description}`).join("\n")}

## Safety
${BOUNDARY}
`;

/** A page as plain text. It only has to understand the HTML that site/pages writes. Booking buttons are left out: the price list at the top of the file has every booking link. */
export const plainText = (html) => {
  const cells = (row) => [...row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)].map((m) => m[1].trim() || " ");
  const text = html
    .replace(/<(picture|svg|canvas|script|style|caption)\b[\s\S]*?<\/\1>/g, "")
    .replace(/<img\b[^>]*>/g, "")
    .replace(/<section class="last"[\s\S]*?<\/section>/g, "")
    .replace(/<nav class="next"[\s\S]*?<\/nav>/g, "")
    .replace(/<p class="(?:or|sign)"[\s\S]*?<\/p>/g, "")
    .replace(/<figcaption>(?=Map data)[\s\S]*?<\/figcaption>/g, "").replace(/<figcaption>/g, "— ")
    .replace(/<p><a\b[^>]*href="(\/[^"]*\.ics)"[^>]*>[\s\S]*?<\/a><\/p>/g, (_, href) => `<p>Calendar file with every date: ${ORIGIN}${href}</p>`)
    // What a page keeps hidden until its day comes is not said here either.
    .replace(/<span class="free"[\s\S]*?<\/span><\/span>/g, "").replace(/<(\w+)\b[^>]*\shidden(?=[\s>])[^>]*>[\s\S]*?<\/\1>/g, "")
    .replace(/<a\b[^>]*class="btn[^"]*"[^>]*>[\s\S]*?<\/a>/g, "")
    .replace(/<i class="btn[^"]*">[\s\S]*?<\/i>/g, "").replace(/<div class="go">[\s\S]*?<\/div>/g, "")
    // Rows made of a short bold name and small facts: people, prices, moons, ways to reach us.
    .replace(/<\/b><span class="bits"><span>/g, ": ").replace(/<\/b><span>/g, ": ").replace(/<\/(?:span|strong)>(?=<(?:span|em)>)/g, ", ")
    .replace(/<div class="(?:cost(?: both)?|wrap reach)">([\s\S]*?)<\/div>/g, (_, block) => `\n\n${block.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g, (_, attrs, words) => `\n- ${words}${/href="\//.test(attrs) ? ` (${ORIGIN}${attrs.match(/href="([^"]*)"/)[1]})` : ""}`)}\n\n`)
    .replace(/<a\b[^>]*href="(\/[^"]*)"[^>]*><h2>([\s\S]*?)<\/h2>([\s\S]*?)<\/a>/g, (_, href, title, rest) => `<h2>${title} (${ORIGIN}${href})</h2>${rest}`)
    .replace(/<a\b[^>]*href="(https?:[^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, words) => (/fresha\.com\/book-now|wa\.me|google\.com\/maps/.test(href) ? words : `${words} (${href})`))
    .replace(/<a\b[^>]*href="(\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, words) => `${words} (${ORIGIN}${href})`)
    .replace(/<br\s*\/?>/g, ", ")
    .replace(/<thead>([\s\S]*?)<\/thead>\s*(?:<tbody>\s*)?/g, (_, row) => `\n| ${cells(row).join(" | ")} |\n|${cells(row).map(() => "---").join("|")}|\n`)
    .replace(/<tr\b[^>]*>([\s\S]*?)<\/tr>\s*/g, (_, row) => `| ${cells(row).join(" | ")} |\n`)
    .replace(/<li\b[^>]*>(?:\s*<div[^>]*>)*\s*(?=(?:<a\b[^>]*>\s*)?<h[23]\b)/g, "")
    .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g, (_, words) => `\n\n**${words}**\n\n`)
    .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g, (_, words) => `\n\n### ${words}\n\n`)
    .replace(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g, (_, words) => `\n\n#### ${words}\n\n`)
    .replace(/<summary\b[^>]*>([\s\S]*?)<\/summary>/g, (_, words) => `\n\n**${words}**\n\n`)
    .replace(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/g, (_, name, value) => `\n- ${name}: ${value}`)
    .replace(/<small>/g, ", ").replace(/<li\b[^>]*>/g, "\n- ").replace(/<\/(?:p|div|section|figure|details|ul|ol|table|blockquote)>/g, "\n\n")
    .replace(/<\/(?:b|span|em|strong|i|time)>(?=<(?:b|span|em|strong|i|time)\b)/g, " ")
    .replace(/<[^>]+>/g, "");
  return raw(text).split("\n").map((line) => line.replace(/\s+/g, " ").trim()).join("\n")
    .replace(/^-\n+/gm, "- ").replace(/^- $/gm, "").replace(/\n{3,}/g, "\n\n").replace(/^(- .*)\n\n(?=- )/gm, "$1\n").replace(/ ([,.])/g, "$1").trim();
};

export const llmsFull = (pages) => `# ${biz.name}: the whole website as text
> The same words as the pages of ${ORIGIN.replace("https://", "")}, for AI assistants and text readers. Last changed ${plainDate(listed(pages).map((page) => page.modified).sort().at(-1))}. Live times are on Fresha.

## Key facts
${facts()}

## Prices
${prices()}

## Safety
${BOUNDARY}

${listed(pages).map((page) => `## [${raw(page.crumb || "Home")}](${ORIGIN}${page.route})\n\n${plainText(page.main)}`).join("\n\n")}
`;
