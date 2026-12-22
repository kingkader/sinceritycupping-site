import {biz, ext, wa} from "../lib/kit.mjs";
import {row, list, skyline, closing, next, qa, checkedLine} from "../lib/parts.mjs";

export default {
  route: "/aftercare/", file: "aftercare/index.html", crumb: "Aftercare", sky: "night", theme: "#0a1030",
  title: "Hijama Aftercare | The first hour, day and week",
  description: "After hijama: rest, drink water, and keep the cupped places dry for 6 to 12 hours. No hard exercise for two to three days. When marks fade, and when to get help.",
  guide: {headline: "After hijama: rest, water, and keep it dry", published: "2026-12-22", sources: [["UK blood services: Complementary and alternative medicine", "https://www.jpac.org.uk/guidelines/wb/index/complementary-and-alternative-medicine/"]]},
  main: `
<section class="head plain nightplain" data-sky="night" data-clear><div class="head-in"><h1>After hijama: rest, water, and keep it dry</h1>
<p class="lead">Keep the cupped places dry for 6 to 12 hours. Leave hard exercise for two to three days. The marks usually fade in 3 to 10 days, and some take longer.</p></div></section>
${skyline([
    ["The first hour", "<p>Drink some water. Eat something light, like honey or dates.</p><p>Feel light-headed? Sit or lie down, and tell us before you leave.</p>"],
    ["The first 12 hours", "<p>Keep the cupped places dry for at least 6 hours, and up to 12. You can wash, but keep the water away from them.</p><p>Leave the dressing alone. Do not scratch or pick.</p>"],
    ["The first day", "<p>Rest. Keep drinking water. Eat light food.</p><p>No smoking, no alcohol, and no sexual intercourse for 24 hours.</p>"],
    ["Two to three days", "<p>No gym, running, football or heavy lifting.</p><p>Wash the places gently with water and pat them dry. Any soreness usually settles in a day or two.</p>"],
    ["The first ten days", "<p>Round marks, a little like bruises, fade. This usually takes 3 to 10 days. Some marks last longer.</p>"],
  ])}
<div class="wrap rows">
${row("When to get help", `<p><strong>Call 999</strong> if you are bleeding and it will not stop, or if you collapse or cannot breathe properly.</p><p><strong>Call NHS 111 or your GP</strong> if you see:</p>${list(["redness that spreads", "swelling or heat that gets worse", "pus", "a fever, or you feel unwell"])}<p>Tell them you have had wet cupping. For anything else, message us on ${ext(wa("Hello, I had hijama with you and I have a question."), `WhatsApp ${biz.phone}`)}.</p>`, "help")}
${row("People also ask", qa([
    ["Can I shower after hijama?", ["Yes, but keep the cupped places out of the water for the first 6 to 12 hours."]],
    ["How long do hijama marks last?", ["Usually 3 to 10 days. Some can last longer. They are round and look a little like bruises."]],
    ["When can I go back to the gym?", ["After two to three days."]],
    ["Can I give blood after hijama?", [`Not straight away. ${ext("https://www.jpac.org.uk/guidelines/wb/index/complementary-and-alternative-medicine/", "UK blood services")} ask you to wait four months after wet cupping, unless the NHS or a registered health professional did it. Tell the donor staff you have had it.`]],
    ["Can I drive home?", ["Only if you feel well. If you are not sure, wait, or take the train or bus."]],
  ]) + checkedLine("2026-12-22", "If the written aftercare you were given says something different, follow that."))}
</div>
${next([["/sunnah-days/", "Your next visit", "The sunnah days to December 2027"], ["/is-hijama-safe/", "Is hijama safe?", "Risks, and who should ask first"], ["/articles/how-to-prepare-for-hijama/", "How to prepare", "For next time"]])}
${closing({title: "When you are ready for the next one."})}`,
};
