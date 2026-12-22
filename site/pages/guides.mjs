import {plainOpening, closing} from "../lib/parts.mjs";
import {wet, full, link, icon} from "../lib/kit.mjs";
import {UNTIL} from "./sunnah-days.mjs";

const GUIDES = [
  ["/first-visit/", "Your first hijama, step by step", `You talk, the cups go on, a small amount of blood is drawn, and the cuts are cleaned and covered. ${wet.range} minutes.`],
  ["/articles/how-to-prepare-for-hijama/", "How to prepare for hijama", "Nothing to eat for six hours before. Keep drinking water. Wear loose clothes."],
  ["/aftercare/", "Hijama aftercare", "Rest, drink water, and keep the cupped areas dry for 6 to 12 hours."],
  ["/sunnah-days/", "Sunnah days for hijama", `The 17th, 19th and 21st of the Islamic month. Every date to ${UNTIL}.`],
  ["/is-hijama-safe/", "Is hijama safe?", "It is not free of risk. What can go wrong, and who should ask a doctor first."],
  ["/what-is-hijama/", "What is hijama?", "The Arabic name for wet cupping, and how it differs from dry cupping."],
  ["/full-body-cupping/", "Full body hijama", `Twice the time, ${full.price}. How it differs from the ${wet.price} session.`],
];
export default {
  route: "/blog/", file: "blog/index.html", crumb: "Guides", sky: "day", theme: "#cddaf6", schemaType: "CollectionPage",
  title: "Hijama Guides | Preparing, aftercare, safety and sunnah days",
  description: "Short, plain answers about hijama from our Streatham clinic: your first visit, how to prepare, aftercare, sunnah days, safety, and wet or dry cupping.",
  main: `
${plainOpening({h1: `Short answers <span class="nb-up">before you book</span>`, lead: "Written by the clinic, in plain words."})}
<div class="wrap guides"><ul>${GUIDES.map(([href, title, text]) => `<li>${link(href, `<h2>${title}</h2><p>${text}</p>${icon("arrow")}`)}</li>`).join("\n")}</ul></div>
${closing()}`,
};
