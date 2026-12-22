import {biz, travel, buses, ext, link} from "../lib/kit.mjs";
import {plainOpening, row, table, closing, next, checkedLine} from "../lib/parts.mjs";

export default {
  route: "/areas/", file: "areas/index.html", crumb: "Getting here", sky: "day",
  title: "Hijama near Brixton, Balham, Tooting and Croydon | Streatham",
  description: `One hijama clinic for South London, by Streatham station. Trains and buses from Brixton, Balham, Tooting, Norbury, Croydon and ${travel.places.length - 5} more places, with journey times.`,
  main: `
${plainOpening({h1: "How long it takes to reach us", lead: "We have one clinic, by Streatham station. Most of South London is one train or one bus away.", extra: `<div class="go">${ext(biz.googleMapsUrl, "Open directions in Google Maps", "btn")}</div>`})}
<div class="wrap rows">
${row("Find your place", `${table({caption: "Journey times to the clinic, door to door", cls: "trips", head: ["From", "How", "Which one", "About"], rows: travel.places.map((p) => ({attrs: `id="${p.from.toLowerCase().replace(/ /g, "-")}"`, cells: [p.from, p.how, p.which, `<b>${p.minutes}</b> min`]}))})}
<p>These times come from the Transport for London journey planner, for a Tuesday in January at about 11:00. They include the walk at each end. ${ext("https://tfl.gov.uk/plan-a-journey/", "Check your own journey")} on the day.</p>`)}
${row("Not on the list?", `<p>Look for a train to Streatham, or any of these buses: ${buses()}. They all stop at Streatham Station. ${link("/contact/", "See the map")}.</p><p>Every appointment is at the clinic.</p>${checkedLine("2026-12-22")}`)}
</div>
${next([["/contact/", "Find us", "Map, hours and phone"], ["/womens-hijama/", "Women", "Aisha, Leah and Fatuma"], ["/mens-hijama/", "Men", "Abu Layla"]])}
${closing()}`,
};
