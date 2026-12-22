import {biz, book, ext, link, wa, plainDate} from "../lib/kit.mjs";
import {opening, row, list, closing, next, qa} from "../lib/parts.mjs";
import {offers} from "../lib/schema.mjs";

const line = (s) => `<li id="${s.id}">${ext(book(s.id), `<b>${s.price}</b><span><strong>${s.name === "Full body cupping" ? `Full body cupping for ${s.audience.toLowerCase()}` : `Wet cupping for ${s.audience.toLowerCase()}`}</strong><em>${s.durationMinutes} minutes${s.cups ? `, ${s.cups.toLowerCase()}` : ""}</em></span><i class="btn small">See times</i>`)}</li>`;
export default {
  route: "/services/", file: "services/index.html", crumb: "Prices", sky: "day", theme: "#a9bdf0",
  title: "Hijama Prices in London | £45 wet cupping, £80 full body",
  description: "Hijama at our Streatham clinic costs £45 for up to 10 cups, or £80 for full body. Same price for women and men. What is included, and what London clinics charge.",
  nodes: () => offers(),
  main: `
${opening({hour: 54, sky: "day", h1: "Hijama is £45. Full body is £80.", lead: "The same price for women and men.", extra: `<div class="go"><a class="btn" href="#booking-options">See all four sessions</a></div>`})}
<div class="after"><div class="wrap">
<h2 id="booking-options" class="sr">The four sessions</h2>
<ul class="prices">${biz.services.map(line).join("\n")}</ul>
<p class="note"><strong>Next you see live times on Fresha.</strong> The page says Sincerity Ruqyah Centre. That is us, at the same address.</p>
</div></div>
<div class="wrap rows">
${row("What is included", list([
    "A private talk before anything starts",
    "New cups and a new blade, used once, on you",
    "Cleaning and dressing at the end",
    "Written aftercare to take home",
  ]))}
${row("What do other London clinics charge?", `<p>We read the price pages of four London hijama clinics on ${plainDate("2026-12-22")}. A standard session was £40 to £55. Longer sessions were £70 to £100.</p><p>Prices differ because the number of cups and the length differ. Wherever you go, ask three things: how many cups, how long, and is anything added on top?</p>`)}
${row("Paying, changing, cancelling", `<p>You book on Fresha. It shows the payment and cancellation terms before you confirm, so read them there.</p><p>No time that suits you? ${ext(wa("Hello, I cannot find a cupping time that suits me."), "Tell us on WhatsApp")}. A message is not a booking. Your booking is the confirmation from Fresha.</p>`)}
${row("Which one is for me?", qa([
    ["It is my first time. Which should I book?", ["Either is fine. If you are not sure, start with the £45 session."]],
    ["What does full body include?", [`Twice the time, and more places. You agree the number of cups with your practitioner first. ${link("/full-body-cupping/", "More about full body")}.`]],
    ["Do you offer dry cupping?", [`The sessions you book here are wet cupping, which is hijama. If you would like dry cupping, message us and ask. ${link("/what-is-hijama/", "See the difference")}.`]],
  ]))}
</div>
${next([["/womens-hijama/", "Women", "Aisha, Leah and Fatuma"], ["/mens-hijama/", "Men", "Abu Layla"], ["/first-visit/", "Your first visit", "Every step, before you come"]])}
${closing()}`,
};
