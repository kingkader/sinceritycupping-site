import {hours, ext, link, wa} from "../lib/kit.mjs";
import {offers} from "../lib/schema.mjs";
import {opening, row, list, people, costs, soonest, closing, next, qa} from "../lib/parts.mjs";

const ask = (text, message) => ext(wa(message), text);
export default {
  route: "/mens-hijama/", file: "mens-hijama/index.html", crumb: "Men", sky: "night", theme: "#0c1334",
  title: "Male Hijama Practitioner in South London | £45, Streatham",
  description: "Hijama for men, by men, in private in Streatham, South London. Up to 10 cups, 40 minutes, £45. Open until 19:00 on weekdays. See live times and book online.",
  nodes: () => offers("men-10", "men-full"),
  main: `
${opening({hour: 16, h1: "Hijama for men, by men", lead: "A man will see you, in private. Up to ten cups, 40 minutes, £45.", extra: `<div class="go">${soonest("Men", false)}${ask("Ask a question on WhatsApp", "Hello, I am a man and I have a question about hijama.")}</div>`})}
<div class="wrap rows">
${row("Who you see", `${people("Men")}<p>Choose Abu Layla, or take the soonest time and Fresha shows you which of our men is free.</p><p>You are told about each stage before it begins. If you want to stop, say so and we stop.</p>`)}
${row("After work, or at the weekend", `<p>We are open until ${hours.weekCloses} from Monday to Friday, and until ${hours.weekendCloses} on Saturday and Sunday.</p><p>We are by Streatham station. ${link("/contact/", "Trains, buses and the map")}.</p>`)}
${row("Gym, sport and heavy work", list([
    "Leave the gym, running, football and heavy lifting for two to three days.",
    "If your job is physical, book just before your days off.",
    "Keep the cupped places dry for the first 6 to 12 hours.",
    `Round marks usually fade in 3 to 10 days. Some last longer. ${link("/aftercare/", "Full aftercare")}.`,
  ]))}
${row("What it costs", costs("Men"))}
${row("Men often ask", qa([
    ["Why does the booking page call him “Imam”?", ["Our men also serve Sincerity Ruqyah Centre, and Fresha uses that title. You are booking cupping."]],
    ["Why does the booking page say Sincerity Ruqyah Centre?", ["That is us, at the same address. The cupping clinic takes its bookings through the centre’s Fresha page."]],
    ["Can I have the sunnah points?", ["Yes, if you want them. Say so in the private talk at the start."]],
    ["Can I come on a sunnah day?", [`Yes, when there is a time free. ${link("/sunnah-days/", "See the dates")}, then look at the live times.`]],
  ]))}
</div>
${next([["/first-visit/", "Your first visit", "Every step, before you come"], ["/articles/how-to-prepare-for-hijama/", "How to prepare", "Food, water and what to wear"], ["/full-body-cupping/", "Full body", "Twice the time, £80"]])}
${closing({title: "See the next free time.", buttons: `<div class="go">${soonest("Men")}</div>`})}`,
};
