import {ext, link, wa} from "../lib/kit.mjs";
import {offers} from "../lib/schema.mjs";
import {row, list, table, pick, picture, closing, next, qa} from "../lib/parts.mjs";

const ask = (text, message) => ext(wa(message), text);
export default {
  route: "/full-body-cupping/", file: "full-body-cupping/index.html", crumb: "Full body cupping", sky: "night", theme: "#141b52",
  title: "Full Body Hijama in South London | £80, 80 to 90 minutes",
  description: "Full body wet cupping in Streatham for £80. 90 minutes for women with a woman, 80 minutes for men with a man. How it differs from the £45 session, and how to book.",
  nodes: () => offers("women-full", "men-full"),
  main: `
<section class="head plain overcups five" data-sky="night" data-clear>
<div class="head-in"><h1>Full body hijama: twice the time, £80</h1>
<p class="lead">90 minutes for women, with a woman. 80 minutes for men, with a man.</p>
${pick("women-full", "men-full")}</div>
</section>
<div class="scene" data-sky="day" data-clear>${picture({name: "five-wide", tall: "five-tall", w: 2400, h: 1100, tw: 1080, th: 1350, alt: "Five clear cups at sunset, with the sun behind the middle one", lazy: false})}</div>
<div class="wrap rows">
${row("£45 or £80?", `${table({caption: "The two sessions side by side", head: ["", "Wet cupping", "Full body"], rows: [
    ["Price", "£45", "£80"],
    ["Women", "45 minutes", "90 minutes"],
    ["Men", "40 minutes", "80 minutes"],
    ["Cups", "Up to ten", "Agreed with you before you start"],
  ]})}<p>Never had hijama before? You can book either. If you are not sure, start with the £45 session. You can always book full body next time.</p>`)}
${row("How many cups, and where?", `<p>You decide that together, in the private talk at the start. Nothing begins until you have agreed the places and the number.</p><p>Would you like to know more first? ${ask("Ask us on WhatsApp", "Hello, I would like to know more about full body cupping.")} and tell us which session you are thinking about.</p>`)}
${row("What is the same", list([
    "A private talk first, then you lie down.",
    "New cups and a new blade, used once, on you.",
    "A hand pump draws the air out. We never use fire.",
    "Everything is cleaned and dressed at the end, and you take written aftercare home.",
  ]))}
${row("What to plan for", list([
    `Nothing to eat for six hours before. Keep drinking water. ${link("/articles/how-to-prepare-for-hijama/", "How to prepare")}.`,
    "More cups means more round marks. They usually fade in 3 to 10 days, and some last longer.",
    `A quiet rest of the day, and no hard exercise for two to three days. ${link("/aftercare/", "Aftercare")}.`,
  ]))}
${row("Worth knowing", qa([
    ["Does longer mean better?", ["No. It means more time and more places. A longer session is not a promise of a better result."]],
    ["Who should ask a doctor first?", [`The same people as for any wet cupping, and it matters more here because the session is longer. ${link("/is-hijama-safe/", "See the list")}.`]],
  ]))}
</div>
${next([["/womens-hijama/", "Women", "Aisha, Leah and Fatuma"], ["/mens-hijama/", "Men", "Abu Layla"], ["/services/", "All prices", "Four sessions, two prices"]])}
${closing({title: "Take the longer hour.", buttons: pick("women-full", "men-full")})}`,
};
