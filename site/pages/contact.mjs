import fs from "node:fs";
import path from "node:path";
import {biz, wet, full, root, travel, buses, hours, closedDay, ext, link, wa, icon} from "../lib/kit.mjs";
import {row, table, closing, next} from "../lib/parts.mjs";

const map = fs.readFileSync(path.join(root, "site/lib/map.svg"), "utf8");
const mail = "sincerityruqyah@gmail.com";
const walk = ["zero", "one", "two", "three", "four", "five"][travel.stationWalk.minutes];
export default {
  route: "/contact/", file: "contact/index.html", crumb: "Find us", sky: "night", schemaType: "ContactPage",
  title: "Find Us | Hijama & Cupping, 330 Streatham High Road SW16",
  description: "Sincerity Cupping Clinic is at 330 Streatham High Road, London SW16 6HH, by Streatham station. Map, trains, buses, opening hours, phone and WhatsApp 07552 540000.",
  main: `
<section class="head maphead" data-sky="night" data-clear>
${map}
<div class="head-in"><h1>330 Streatham <span class="nb-up">High Road,</span> <span class="nb-up">by the station</span></h1>
<p class="lead">${biz.name}, London ${biz.address.postcode}. We are inside Sincerity Ruqyah Centre.</p>
<div class="go">${ext(biz.googleMapsUrl, "Open directions in Google Maps", "btn")}</div></div>
<p class="credit">Map data © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap contributors</a></p>
</section>
<div class="wrap reach"><a href="tel:${biz.telephone}">${icon("phone")}<b>${biz.phone}</b><span>Call us</span></a><a href="${wa("Hello, I have a question about cupping.")}" rel="noopener">${icon("chat")}<b>WhatsApp</b><span>Send a message</span></a><a href="mailto:${mail}">${icon("mail")}<b>Email</b><span>${mail.replace("@", "@<wbr>")}</span></a></div>
<div class="wrap rows">
${row("When we are open", `${table({caption: "Opening hours", cls: "hours", head: ["Day", "Open"], rows: hours.map((g) => [g.label, g.time])})}<p><strong>We close on one day a year, ${closedDay}.</strong> Bank holidays and New Year are normal days.</p><p>Not everyone works every day. The live times on Fresha show who is here. ${link("/#book", "See times")}.</p>`)}
${row("By train", `<p><strong>Streatham station</strong> is about ${walk} minutes’ walk from our door. Southern and Thameslink trains stop there.</p><p>Leave by the main entrance onto Streatham High Road and turn left. We are on the same side of the road, about ${travel.stationWalk.metres} metres along.</p>`)}
${row("By bus", `<p>These buses stop at <strong>Streatham Station</strong>: ${buses()}.</p><p>A few minutes further away: ${buses(travel.busesNearby)}.</p><p>${link("/areas/", "See how long it takes from where you live")}.</p>`)}
${row("By car", `<p>Streatham High Road is the A23. Parking rules change from street to street, so read the signs. If parking matters to you, ${ext(wa("Hello, where can I park near the clinic?"), "ask us before you set off")}.</p>`)}
${row("If you need help with access", `<p>Tell us before you travel if you use a wheelchair, find stairs difficult, need help at the door, or need information in another way. We will tell you exactly what to expect.</p><p>Is something on this website hard to use? ${ext(wa("Hello, I had trouble using your website."), "Tell us")} and we will help you book another way.</p>`, "accessibility")}
</div>
${next([["/areas/", "Getting here", "From Brixton, Balham, Croydon and more"], ["/first-visit/", "Your first visit", "Every step, before you come"], ["/services/", "Prices", `${wet.price} or ${full.price}`]])}
${closing({title: "See you soon."})}`,
};
