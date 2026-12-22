import {wet, full, ext, link} from "../lib/kit.mjs";
import {opening, row, table, closing, next, qa, checkedLine} from "../lib/parts.mjs";

const NCCIH = "https://www.nccih.nih.gov/health/cupping";
export default {
  route: "/what-is-hijama/", file: "what-is-hijama/index.html", crumb: "What is hijama?", sky: "night", theme: "#1d1c55",
  title: "What Is Hijama? Wet cupping and dry cupping explained",
  description: "Hijama is the Arabic name for wet cupping: cups draw the skin up, small cuts are made, and a small amount of blood is drawn. How it differs from dry cupping.",
  guide: {headline: "What is hijama?", published: "2026-12-22", sources: [["NCCIH: Cupping", "https://www.nccih.nih.gov/health/cupping"], ["Sahih al-Bukhari 5696", "https://sunnah.com/bukhari:5696"]]},
  main: `
${opening({hour: 24, h1: "What is hijama?", lead: "Hijama is the Arabic name for wet cupping. Cups draw the skin up, small, shallow cuts are made, and the cups go back on to draw a small amount of blood."})}
<div class="wrap rows">
${row("Wet cupping or dry cupping?", `${table({caption: "Wet cupping and dry cupping side by side", head: [`<span class="sr">Question</span>`, "Wet cupping (hijama)", "Dry cupping"], rows: [
    ["Is the skin opened?", "Yes, with small, shallow cuts", "No"],
    ["Is there blood?", "A small amount", "No"],
    ["Does it leave marks?", "Yes, round marks", "Yes, round marks"],
    ["Can you book it here?", `Yes, ${link("/services/", `from ${wet.price}`)}`, "Ask us first"],
  ]})}<p>The difference is one thing: whether the skin is opened. ${ext(NCCIH, "NCCIH")} explains it the same way.</p>`)}
${row("Is it like a massage?", `<p>No. Massage works the muscles and soft tissue by hand. Hijama uses cups, and opens the skin. We do not offer massage.</p>`)}
${row("Where it comes from", `<p>Cupping is an old practice, used in several parts of the world, including China and the Middle East.</p><p>For Muslims it is also a sunnah. The Prophet ﷺ named cupping among the best of treatments (Sahih <span class="nb">al-Bukhari</span> ${ext("https://sunnah.com/bukhari:5696", "5696")}). Many choose the ${link("/sunnah-days/", "17th, 19th and 21st")} of the Islamic month.</p><p>You do not need to be Muslim to have it. People of every faith and background are welcome here.</p>`)}
${row("What does research say?", `<p>Research on cupping is limited, and most of it is low quality. So we make no medical promises. The ${ext(NCCIH, "NCCIH summary")} is short and fair. Read it before you decide.</p>`)}
${row("People also ask", qa([
    ["How do you say hijama?", [`Hi-JAA-ma. In Arabic it is written <span lang="ar" dir="rtl">حجامة</span>.`]],
    ["Is hijama the same as cupping therapy?", ["Hijama is one kind of cupping therapy: wet cupping. “Cupping therapy” on its own can mean wet or dry, so ask which one a clinic offers."]],
    ["How long does it take?", [`A standard session with us takes ${wet.range} minutes. Full body takes ${full.range}.`]],
  ]) + checkedLine("2026-12-22"))}
</div>
${next([["/first-visit/", "Your first visit", "Every step of the session"], ["/is-hijama-safe/", "Is hijama safe?", "Risks, and who should ask first"], ["/services/", "Prices", `${wet.price} or ${full.price}`]])}
${closing()}`,
};
