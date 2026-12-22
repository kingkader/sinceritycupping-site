import {biz, wet, full, names, ext, link, wa} from "../lib/kit.mjs";
import {offers} from "../lib/schema.mjs";
import {row, list, table, pick, opensFresha, whatHappens, picture, closing, next, qa} from "../lib/parts.mjs";

const ask = (text, message) => ext(wa(message), text);
const mins = n => `<span class="nb">${n} minutes</span>`;
export default {
  route: "/full-body-cupping/", file: "full-body-cupping/index.html", crumb: "Full body cupping", sky: "night", theme: "#141b52", book: "/full-body-cupping/#book",
  title: `Full Body Hijama in South London | ${full.price}, ${full.range} minutes`,
  description: `Full body wet cupping in Streatham for ${full.price}. ${full.women} minutes for women with a woman, ${full.men} minutes for men with a man. How it differs from the ${wet.price} session.`,
  nodes: () => offers("women-full", "men-full"),
  main: `
<section class="head plain overcups five" data-sky="night" data-clear>
<div class="head-in"><h1>Full body hijama: twice the time, ${full.price}</h1>
<p class="lead">At ${biz.name}, Streatham. ${full.women} minutes for women, with a woman. ${full.men} minutes for men, with a man.</p>
${pick("women-full", "men-full")}
${opensFresha}</div>
</section>
<div class="scene" data-sky="day" data-clear>${picture({name: "sunset-wide", tall: "sunset-tall", w: 2400, h: 1100, tw: 1080, th: 1350, alt: "Five clear cups at sunset, with the sun behind the middle one", lazy: false})}</div>
<div class="wrap rows">
${whatHappens()}
${row(`${wet.price} or ${full.price}?`, `${table({caption: "The two sessions side by side", cls: "duo", head: [`<span class="sr">Details</span>`, "Wet cupping", "Full body"], rows: [
    ["Price", wet.price, full.price],
    ["Women", mins(wet.women), mins(full.women)],
    ["Men", mins(wet.men), mins(full.men)],
    ["Cups", `Up to ${wet.cupsWord}`, "Agreed with you before you start"],
  ]})}<p>Never had hijama before? You can book either. If you are not sure, start with the ${wet.price} session. You can always book full body next time.</p>`)}
${row("You agree the number of cups first", `<p>You and your practitioner decide it together, in the private chat at the start. Nothing begins until you have agreed how many cups, and where.</p><p>Would you like to know more first? ${ask("Ask us on WhatsApp", "Hello, I would like to know more about full body cupping.")} and tell us which session you are thinking about.</p>`)}
${row("What is the same", list([
    "A private chat first, then you lie down.",
    "New cups and a new blade, used once, on you.",
    "A hand pump draws the air out. We never use fire.",
    "Everything is cleaned and covered at the end, and you go home with written aftercare advice.",
  ]))}
${row("What to plan for", list([
    `Nothing to eat for six hours before. Keep drinking water. ${link("/articles/how-to-prepare-for-hijama/", "How to prepare")}.`,
    "More cups means more round marks. They usually fade in 3 to 10 days, and some last longer.",
    `A quiet rest of the day, and no hard exercise for two to three days. ${link("/aftercare/", "Aftercare")}.`,
  ]))}
${row("Worth knowing", qa([
    ["Does longer mean better?", ["No. It means more time and more areas. A longer session is not a promise of a better result."]],
    ["Who should ask a doctor first?", [`The same people as for any wet cupping, and it matters more here because the session is longer. ${link("/is-hijama-safe/", "See the list")}.`]],
  ]))}
</div>
${next([["/womens-hijama/", "Women", names("Women")], ["/mens-hijama/", "Men", names("Men")], ["/services/", "All prices", "Four sessions, two prices"]])}
${closing({title: "Book a full body session.", id: "book", buttons: pick("women-full", "men-full")})}`,
};
