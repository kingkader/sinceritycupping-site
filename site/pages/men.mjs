import {biz, wet, full, closingTimes, lateWeekdays, ext, link, wa} from "../lib/kit.mjs";
import {offers} from "../lib/schema.mjs";
import {opening, row, list, people, soonest, opensFresha, whatHappens, beforeYouBook, kitThenCost, closing, next, qa} from "../lib/parts.mjs";

const ask = (text, message) => ext(wa(message), text);
export default {
  route: "/mens-hijama/", file: "mens-hijama/index.html", crumb: "Men", sky: "night", theme: "#0c1334", book: "/mens-hijama/#book",
  title: `Hijama (Wet Cupping) for Men, South London | ${wet.price}, Streatham`,
  description: `Hijama (wet cupping) for men, by men, in private in Streatham, South London. Up to ${wet.cups} cups, ${wet.men} minutes, ${wet.price}. ${lateWeekdays}Book online.`,
  nodes: () => offers("men-10", "men-full"),
  main: `
${opening({hour: 16, h1: "Hijama for men, by men", lead: `You will see a male practitioner in private at ${biz.name}, Streatham. Wet cupping, up to ${wet.cupsWord} cups, ${wet.men} minutes, ${wet.price}.`, extra: `<div class="go">${soonest("Men", false)}${ask("Ask a question on WhatsApp", "Hello, I am a man and I have a question about hijama.")}</div>${opensFresha}`})}
<div class="wrap rows">
${whatHappens()}
${row("Who you see", `${people("Men")}<p>Choose Abu Layla, or press “See times for men” and Fresha shows you which of our men is free.</p><p>You are told about each stage before it begins. If you want to stop, say so and we stop.</p>`)}
${row("After work, or at the weekend", `<p>We are open ${closingTimes}. The live times on Fresha show the last one you can book.</p><p>We are by Streatham station. ${link("/contact/", "Trains, buses and the map")}.</p>`)}
${row("Gym, sport and heavy work", list([
    "Leave the gym, running, football and heavy lifting for two to three days.",
    "If your job is physical, book just before your days off.",
    "Keep the cupped areas dry for the first 6 to 12 hours.",
    `Round marks usually fade in 3 to 10 days. Some last longer. ${link("/aftercare/", "Full aftercare")}.`,
  ]))}
${beforeYouBook()}
</div>
${kitThenCost("Men")}
<div class="wrap rows">
${row("Men often ask", qa([
    ["Why does the booking page call him “Imam”?", ["Our men also serve Sincerity Ruqyah Centre, and Fresha uses that title. You are booking cupping."]],
    ["Why does the booking page say Sincerity Ruqyah Centre?", ["That is us, at the same address. Sincerity Cupping Clinic is a trading name of Sincerity Ruqyah Centre."]],
    ["Can I have the sunnah points?", ["Yes, if you want them. Say so when you talk at the start."]],
    ["Can I come on a sunnah day?", [`Yes, when there is a time free. ${link("/sunnah-days/", "See the dates")}, then look at the live times.`]],
  ]))}
</div>
${next([["/first-visit/", "Your first visit", "Every step, before you come"], ["/articles/how-to-prepare-for-hijama/", "How to prepare", "Food, water and what to wear"], ["/full-body-cupping/", "Full body", `Twice the time, ${full.price}`]])}
${closing({title: "See the next free time.", id: "book", buttons: `<div class="go">${soonest("Men")}</div>`})}`,
};
