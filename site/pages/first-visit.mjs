import {ext, link, wa} from "../lib/kit.mjs";
import {opening, row, list, closing, next, qa, checkedLine} from "../lib/parts.mjs";

const ask = (text, message) => ext(wa(message), text);
const step = (n, frame, title, text) => `<li><img src="/assets/img/step-${frame}.webp" alt="" width="640" height="720" loading="lazy" decoding="async"><div><h2>${title}</h2>${text.map((t) => `<p>${t}</p>`).join("")}</div></li>`;
export default {
  route: "/first-visit/", file: "first-visit/index.html", crumb: "First visit", sky: "day", theme: "#8d86c4",
  title: "First Time Having Hijama? What happens, step by step",
  description: "What happens at your first hijama session: the private talk, the cups, a small amount of blood, the dressings. Does it hurt, what to wear, and can you drive home?",
  guide: {headline: "Your first hijama, step by step", published: "2026-12-22", sources: [["The Highway Code, rules 89 to 102", "https://www.gov.uk/guidance/the-highway-code/rules-for-drivers-and-motorcyclists-89-to-102"]]},
  main: `
${opening({hour: 46, sky: "day", h1: "Your first hijama, step by step", lead: "You talk. The cups go on. A small amount of blood is drawn. You are cleaned and dressed. It takes 40 to 45 minutes."})}
<ol class="steps wrap">
${step(1, "00", "We talk, in private", ["You say what you would like, and ask anything at all. Together you agree where the cups will go. If you want the sunnah points, say so.", "Tell your practitioner about any condition or medicine now. Nothing starts until you are ready."])}
${step(2, "11", "The cups go on", ["You lie down on a bed with a new cover. Your practitioner wears gloves.", "Clear cups are placed on your skin and a small hand pump draws the air out. You feel a firm pull. We never use fire. A standard session is up to ten cups."])}
${step(3, "14", "A small amount of blood", ["After a few minutes the cups come off. Your practitioner makes small, shallow openings with a new blade, then puts the cups back on briefly.", "A small amount of blood collects in the cups. You do not have to look."])}
${step(4, "27", "Cleaned and dressed", ["The cups come off, and each place is cleaned and covered. The cups and blade are disposed of safely.", "You take written aftercare home."])}
</ol>
<div class="wrap rows">
${row("What people worry about", qa([
    ["Does it hurt?", ["People feel it differently. The cups pull firmly, and the openings are small and shallow. If anything feels uncomfortable, say so straight away and we pause."]],
    ["Can I stop part way through?", ["Yes. Say so at any point."]],
    ["What if I do not like the sight of blood?", ["Tell your practitioner at the start. You are lying down and you do not need to look."]],
    ["Will people see the marks?", ["You will have round marks, a little like bruises, where the cups were. They usually fade in 3 to 10 days, and some last longer. If you have an event coming, book well before it."]],
    ["Can I drive home?", [`Only if you feel well. The ${ext("https://www.gov.uk/guidance/the-highway-code/rules-for-drivers-and-motorcyclists-89-to-102", "Highway Code")} says you must be fit to drive. If you are not sure how you will feel, come by train or bus. ${link("/contact/", "We are by Streatham station")}.`]],
    ["Can I bring someone?", [`${ask("Ask us first", "Hello, may I bring someone with me to my first hijama appointment?")}, so we can tell you what is possible.`]],
    ["Is there a minimum age?", [`${ask("Ask us before you book", "Hello, I would like to ask about hijama for someone under 18.")} for anyone under 18.`]],
  ]))}
${row("Before you come", `${list(["Nothing to eat for six hours before. Keep drinking water.", "Loose, comfortable clothes.", "No smoking or alcohol before, or after."])}<p>If you have diabetes or take insulin, ask your doctor before you fast. ${link("/articles/how-to-prepare-for-hijama/", "How to prepare, in full")}.</p>`)}
${row("When you arrive", `<p>We are at 330 Streatham High Road, inside Sincerity Ruqyah Centre. If you would like help at the door, ${link("/contact/#accessibility", "tell us before you travel")}.</p>${checkedLine("2026-12-22")}`)}
</div>
${next([["/aftercare/", "Aftercare", "The first hour, day and week"], ["/is-hijama-safe/", "Is hijama safe?", "Risks, and who should ask first"], ["/services/", "Prices", "£45 or £80"]])}
${closing({title: "Ready when you are."})}`,
};
