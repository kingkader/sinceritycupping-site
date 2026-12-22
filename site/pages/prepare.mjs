import {ext, link, wa} from "../lib/kit.mjs";
import {UNTIL} from "./sunnah-days.mjs";
import {row, skyline, closing, next, qa, checkedLine} from "../lib/parts.mjs";

const NCCIH = "https://www.nccih.nih.gov/health/cupping";
export default {
  route: "/articles/how-to-prepare-for-hijama/", file: "articles/how-to-prepare-for-hijama/index.html", crumb: "How to prepare", parent: ["Guides", "/blog/"], sky: "night", theme: "#0a1030",
  title: "How to Prepare for Hijama | Food, water and what to wear",
  description: "How to prepare for hijama: no food for six hours before, keep drinking water, wear loose clothes. What to do the night before, on the day, and who should not fast.",
  guide: {headline: "How to prepare for hijama", published: "2026-11-10", sources: [["NCCIH: Cupping", NCCIH]]},
  main: `
<section class="head plain nightplain" data-sky="night" data-clear><div class="head-in"><h1>How to prepare for hijama</h1>
<p class="lead">Nothing to eat for six hours before. Keep drinking water. Wear loose clothes.</p></div></section>
${skyline([
    ["The night before", "<p>Drink water. No alcohol.</p><p>Coming in the morning? Most of your six hours will pass while you sleep.</p>"],
    ["Six hours before", "<p>Stop eating. Carry on drinking water.</p><p>No smoking.</p>"],
    ["Before you leave", "<p>Put on something loose. The areas being cupped need to be uncovered, so tight layers and awkward fastenings make it harder.</p><p>If you are Muslim, make your intention, and make wudu.</p>"],
    ["When you arrive", "<p>Your session begins with a private chat. Say if you have any condition, take any medicine, or have an allergy. Ask anything you like. Nothing starts until you are ready.</p>"],
  ])}
<div class="wrap rows">
${row("Who should not fast without asking", `<p><strong>If you have diabetes, or take insulin, ask your doctor before you go six hours without food.</strong></p><p>The same goes for anyone who has been told not to skip meals. ${link("/is-hijama-safe/", "See who else should ask a doctor first")}.</p>`)}
${row("People also ask", qa([
    ["Can I drink water before hijama?", ["Yes. Keep drinking water right up to your session."]],
    ["Can I drink tea or coffee?", [`We only ask you to stop eating, and to drink plenty of water. ${ext(wa("Hello, I have a question about preparing for hijama."), "Ask us")} if you are not sure about something you usually drink.`]],
    ["What should I wear to hijama?", ["Loose, comfortable clothes in two pieces. There is no uniform and no special outfit."]],
    ["Should I stop my medicine?", ["No. Never stop a medicine because of cupping. If you take blood-thinning medicine, speak to your doctor before you book."]],
    ["Should I send you my medical details before I come?", ["Please do not send health details by WhatsApp, email or Fresha. Tell your practitioner in private, before anything starts."]],
  ]) + checkedLine("2026-12-22", `For an independent view, read the ${ext(NCCIH, "NCCIH page on cupping")}.`))}
</div>
${next([["/first-visit/", "Your first visit", "Every step of the session"], ["/aftercare/", "Aftercare", "The first hour, day and week"], ["/sunnah-days/", "Sunnah days", `Every date to ${UNTIL}`]])}
${closing({title: "Ready when you are."})}`,
};
