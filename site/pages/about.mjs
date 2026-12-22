import {companyLine} from "../lib/layout.mjs";
import {biz, reviews, names, book, ext, link, freeFrom} from "../lib/kit.mjs";
import {opening, row, list, reviewsRead, closing, next} from "../lib/parts.mjs";

const words = {
  mona: ["Mona sees women five days a week, for wet cupping and full body cupping."],
  "aisha-mejri": ["Aisha explains each stage before it begins, and follows our hygiene steps throughout.", `Women have left ${ext(reviews["aisha-mejri"].url, `${reviews["aisha-mejri"].count} reviews for her on Fresha`)}. The average is ${reviews["aisha-mejri"].score} out of 5.`],
  leah: ["Leah sees women for wet cupping and full body cupping."],
  fatuma: ["Fatuma sees women. Fresha may show her name as Fatimah.", `She has ${ext(reviews.fatuma.url, `${reviews.fatuma.count} reviews on Fresha`)}, with an average of ${reviews.fatuma.score} out of 5.`],
  "abu-layla": ["Abu Layla sees men. He explains each stage before it begins, and follows our hygiene steps throughout.", "Fresha calls him “Imam”, because he also serves the centre. You are booking cupping."],
};
const one = (p) => `<section class="one" id="${p.id}"><h2>${p.name.replace(/^(Sister|Brother) /, "").replace(" ", " <wbr>")}</h2><div>
<p class="years"><b>${p.years}</b> years’ experience. For ${p.servesAudience.toLowerCase()}.</p>
${words[p.id].map((t) => `<p>${t}</p>`).join("")}
<p>${ext(book(p.servesAudience === "Women" ? "women-10" : "men-10", p.id), `See times with ${p.short}`, "btn")}${freeFrom(p.id)}</p></div></section>`;
export default {
  route: "/about/", file: "about/index.html", crumb: "Our team", sky: "night", theme: "#2f2b6b", schemaType: "AboutPage",
  title: "Our Hijama Practitioners in Streatham | Women and men",
  description: `${names("Women")} see women. ${names("Men")} sees men. Years of experience, reviews, and direct links to each person’s times at our Streatham clinic.`,
  main: `
${opening({hour: 36, h1: "You choose who does your hijama", lead: `${names("Women")} see women. ${names("Men")} sees men.`})}
<div class="wrap team">
${biz.practitioners.map(one).join("\n")}
<p class="checked">${reviewsRead} Follow each link to read every review yourself.</p>
</div>
<div class="wrap rows">
${row("What you can expect from us", list([
    "We explain first. Nothing starts until you agree.",
    "If you want to stop, we stop.",
    "Cups and blades are new, and used once.",
    "Women see women. Men see men.",
    "No medical promises. Cupping does not replace your doctor.",
  ]))}
${row("Part of Sincerity Ruqyah Centre", `<p>Sincerity Cupping Clinic is inside Sincerity Ruqyah Centre, at ${biz.address.street}, ${biz.address.postcode}. It has its own phone line, ${ext(`tel:${biz.telephone}`, biz.phone)}.</p><p>When you book, Fresha shows the centre’s name, because both take bookings through one page. It is the right place.</p><p>People of every faith and background are welcome. You do not need a religious reason to come.</p>`)}
${row("Who runs it", `<p>${companyLine}</p><p>${link("/privacy/", "How we look after your information")}.</p>`)}
</div>
${next([["/womens-hijama/", "Women", "What to know before you book"], ["/mens-hijama/", "Men", "What to know before you book"], ["/is-hijama-safe/", "Is hijama safe?", "Risks, and who should ask first"]])}
${closing({title: "Who would you like to see?"})}`,
};
