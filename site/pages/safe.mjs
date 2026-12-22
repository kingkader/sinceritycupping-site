import {ext, link, wa} from "../lib/kit.mjs";
import {picture, row, list, closing, next, qa, checkedLine} from "../lib/parts.mjs";

const NCCIH = "https://www.nccih.nih.gov/health/cupping";
export default {
  route: "/is-hijama-safe/", file: "is-hijama-safe/index.html", crumb: "Is hijama safe?", sky: "day", theme: "#bdcef2",
  title: "Is Hijama Safe? Side effects and who should ask first",
  description: "Hijama is not free of risk: wet cupping opens the skin. The possible side effects, how our Streatham clinic works, and who should speak to a doctor before booking.",
  guide: {headline: "Is hijama safe?", published: "2026-12-22", sources: [["NCCIH: Cupping", "https://www.nccih.nih.gov/health/cupping"], ["UK blood services: Complementary and alternative medicine", "https://www.jpac.org.uk/guidelines/wb/index/complementary-and-alternative-medicine/"]]},
  main: `
<section class="head plain overcups clean" data-sky="day" data-clear>
<div class="head-in"><h1>Is hijama safe?</h1>
<p class="lead">It is not free of risk. Wet cupping opens the skin, so clean equipment matters, and some people should speak to a doctor first.</p></div>
</section>
<div class="scene flow-on" data-sky="day" data-clear style="--floor:#92adee">${picture({name: "kit-wide", w: 2000, h: 1100, alt: "Five clear cups standing in a row in morning light", lazy: false})}</div>
<div class="wrap rows">
${row("Speak to a doctor first if", `${list([
    "you are pregnant, or think you may be",
    "you take blood-thinning medicine, such as warfarin",
    "you have a bleeding disorder, such as haemophilia",
    "you have severe anaemia",
    "you are having chemotherapy",
    "you have diabetes",
    "you have a pacemaker",
    "you have eczema or psoriasis",
    "you have a skin infection or open wound where the cups would go",
    "you often faint",
    "you gave blood recently",
    "you are booking for someone very old or very young",
  ], "list two")}<p>We do not decide this for you. Your doctor knows you. If something you tell us on the day means we should not go ahead, we stop or move the appointment.</p>`, "ask-first")}
${row("What can go wrong", `<p>The US National Center for Complementary and Integrative Health (${ext(NCCIH, "NCCIH")}) lists these possible side effects:</p>${list(["marks on the skin that last", "scars", "burns", "infection", "eczema or psoriasis getting worse"])}<p>It also describes rare, serious cases: bleeding inside the skull after cupping on the scalp, and anaemia after repeated wet cupping.</p><p>And it warns that hepatitis B and C can spread when equipment is used on more than one person without being sterilised between them. That is why everything that touches your blood here is used once.</p>`)}
${row("How we work", list([
    "New cups for you. Used once.",
    "A new blade for you. Used once.",
    "A new cover on the bed.",
    "Gloves on, every time.",
    "A hand pump draws the air out. No fire, so no flame near your skin.",
    "Each place is cleaned and dressed before you leave.",
    "Used cups and blades are disposed of safely.",
  ]))}
${row("People also ask", qa([
    ["Does cupping work?", [`Research is limited, and much of it is low quality. So we make no medical promises. ${ext(NCCIH, "Read the NCCIH summary")} and decide for yourself.`]],
    ["Can I give blood after hijama?", [`Not straight away. ${ext("https://www.jpac.org.uk/guidelines/wb/index/complementary-and-alternative-medicine/", "UK blood services")} ask you to wait four months after wet cupping, unless the NHS or a registered health professional did it.`]],
    ["Can hijama replace my treatment?", ["No. Do not stop or change any treatment or medicine because of cupping."]],
    ["What are the signs of infection?", [`Redness that spreads, swelling, pus or a fever. ${link("/aftercare/#help", "When to get help")}.`]],
  ]) + checkedLine("2026-12-22"))}
</div>
${next([["/first-visit/", "Your first visit", "Every step of the session"], ["/aftercare/", "Aftercare", "The first hour, day and week"], ["/about/", "Our team", "Who you will see"]])}
${closing({title: "Happy to go ahead?", line: `Please do not send health details by WhatsApp. Ask your doctor, or tell your practitioner in private. ${ext(wa("Hello, I have a question about how your clinic works."), "Anything else, message us")}.`})}`,
};
