import {biz, wet, full, names, reviews, ext, link, wa} from "../lib/kit.mjs";
import {offers} from "../lib/schema.mjs";
import {opening, row, people, soonest, opensFresha, whatHappens, beforeYouBook, kitThenCost, quote, reviewsRead, closing, next, qa} from "../lib/parts.mjs";

const ask = (text, message) => ext(wa(message), text);
export default {
  route: "/womens-hijama/", file: "womens-hijama/index.html", crumb: "Women", sky: "night", theme: "#1b1a45", book: "/womens-hijama/#book",
  title: `Female Hijama (Wet Cupping) in South London | ${wet.price}, Streatham`,
  description: `Hijama (wet cupping) for women, by women. ${names("Women", "or")} will see you in private in Streatham. Up to ${wet.cups} cups, ${wet.women} minutes, ${wet.price}. Book online.`,
  nodes: () => offers("women-10", "women-full"),
  main: `
${opening({hour: 34, h1: "Hijama for women, by women", lead: `${names("Women", "or")} will see you in private at ${biz.name}, Streatham. Wet cupping, up to ${wet.cupsWord} cups, ${wet.women} minutes, ${wet.price}.`, extra: `<div class="go">${soonest("Women", false)}${ask("Ask a question on WhatsApp", "Hello, I am a woman and I have a question about hijama.")}</div>${opensFresha}`})}
<div class="wrap rows">
${whatHappens()}
${row("Choose who you see", `${people("Women")}<p>If you do not mind who you see, press “See times for women” above. Fresha shows everyone who is free.</p>`)}
${row("What you uncover", `<p>Only the areas where the cups will go. You and your practitioner agree them before anything starts.</p><p>Wear something loose that is easy to move aside. Tight layers and one-piece clothes make it harder.</p><p>Worried about changing, your hijab, or who is in the room? ${ask("Ask us first", "Hello, I would like to ask about privacy for a women's hijama appointment.")}. We will tell you exactly how it works.</p>`)}
${beforeYouBook([
    "<strong>Pregnant?</strong> Speak to your midwife or doctor first.",
    "<strong>Severe anaemia, or a bleeding disorder?</strong> Wet cupping draws blood. Speak to your doctor first.",
    `<strong>On your period?</strong> Call us on ${ext(`tel:${biz.telephone}`, biz.phone)} and we will help you choose a day.`,
  ])}
</div>
${kitThenCost("Women")}
<div class="wrap rows">
${row("What clients have said", `${quote()}<p>Read every review yourself, on Fresha: ${ext(reviews["aisha-mejri"].url, `${reviews["aisha-mejri"].count} reviews for Aisha`)} and ${ext(reviews.fatuma.url, `${reviews.fatuma.count} for Fatuma`)}.</p><p>${reviewsRead}</p>`)}
${row("Women often ask", qa([
    ["Can I see the same person again?", ["Yes. Use the name above each time and you go straight to that person’s times."]],
    ["Why does the booking page say Sincerity Ruqyah Centre?", ["That is us, at the same address. Sincerity Cupping Clinic is a trading name of Sincerity Ruqyah Centre."]],
    ["Can I come on a sunnah day?", [`Yes, when someone is free that day. ${link("/sunnah-days/", "See the dates")}, then look at the live times. Not everyone works on every date.`]],
    ["Can I bring someone with me?", [`${ask("Ask us first", "Hello, may I bring someone with me to my hijama appointment?")}, so we can tell you what is possible.`]],
  ]))}
</div>
${next([["/first-visit/", "Your first visit", "Every step, before you come"], ["/aftercare/", "Aftercare", "The first hour, day and week"], ["/full-body-cupping/", "Full body", `Twice the time, ${full.price}`]])}
${closing({title: "See who is free.", id: "book", buttons: `<div class="go">${soonest("Women")}</div>`})}`,
};
