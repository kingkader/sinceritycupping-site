import {biz, wet, full, ext, link, wa, plainDate} from "../lib/kit.mjs";
import {opening, row, list, prices, whatHappens, beforeYouBook, closing, next, qa} from "../lib/parts.mjs";
import {offers} from "../lib/schema.mjs";

export default {
  route: "/services/", file: "services/index.html", crumb: "Prices", sky: "day", theme: "#a9bdf0",
  title: `Hijama Prices in London | ${wet.price} wet cupping, ${full.price} full body`,
  description: `Hijama at our Streatham clinic costs ${wet.price} for up to ${wet.cups} cups, or ${full.price} for full body. Same price for women and men. What is included, and what London clinics charge.`,
  nodes: () => offers(),
  main: `
${opening({hour: 54, sky: "day", h1: `Hijama is ${wet.price}. Full body is ${full.price}.`, lead: `At ${biz.name} in Streatham, South London. Women see women, men see men. Same price for both.`, extra: `<div class="go"><a class="btn" href="#booking-options">See all four sessions</a></div>`})}
<div class="after"><div class="wrap">
<h2 id="booking-options" class="sr">The four sessions</h2>
${prices()}
<p class="note"><strong>Next you see live times on Fresha.</strong> The page says Sincerity Ruqyah Centre. That is us, at the same address.</p>
</div></div>
<div class="wrap rows">
${whatHappens()}
${row("What is included", list([
    "A private chat before anything starts",
    "New cups and a new blade, used once, on you",
    "Every cut cleaned and covered at the end",
    "Written aftercare advice to take home",
  ]))}
${beforeYouBook()}
${row("What do other London clinics charge?", `<p>We read the price pages of four London hijama clinics on ${plainDate("2026-12-22")}. A standard session was £40 to £55. Longer sessions were £70 to £100. At ${biz.name} in Streatham it is ${wet.price} for up to ${wet.cups} cups, or ${full.price} for full body.</p><p>Prices differ because the number of cups and the length differ. Wherever you go, ask three things: how many cups, how long, and is anything added on top?</p>`)}
${row("Paying, changing, cancelling", `<p>You book on Fresha. It shows the payment and cancellation terms before you confirm, so read them there.</p><p>No time that suits you? ${ext(wa("Hello, I cannot find a cupping time that suits me."), "Tell us on WhatsApp")}. A message is not a booking. Your booking is the confirmation from Fresha.</p>`)}
${row("Which one is for me?", qa([
    ["It is my first time. Which should I book?", [`Either is fine. If you are not sure, start with the ${wet.price} session.`]],
    ["What does full body include?", [`Twice the time, and more areas. You agree the number of cups with your practitioner first. ${link("/full-body-cupping/", "More about full body")}.`]],
    ["Do you offer dry cupping?", [`The sessions you book here are wet cupping, which is hijama. If you would like dry cupping, message us and ask. ${link("/what-is-hijama/", "See the difference")}.`]],
  ]))}
</div>
${next([["/womens-hijama/", "Women", "Aisha, Leah and Fatuma"], ["/mens-hijama/", "Men", "Abu Layla"], ["/first-visit/", "Your first visit", "Every step, before you come"]])}
${closing()}`,
};
