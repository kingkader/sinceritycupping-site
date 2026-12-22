import fs from "node:fs";
import path from "node:path";
import {biz, root, travel, buses, ext, link} from "../lib/kit.mjs";
import {row, table, closing, next, checkedLine} from "../lib/parts.mjs";

const map = fs.readFileSync(path.join(root, "site/lib/map.svg"), "utf8");
export const placeId = (name) => name.toLowerCase().replace(/ /g, "-");
const direct = travel.places.filter((p) => p.how.includes("direct")).length;
const trips = (title, from, to) => {
  const places = travel.places.filter((p) => p.minutes >= from && p.minutes < to);
  return row(title, table({caption: `${places.length} places, door to door`, cls: "trips", head: ["From", "How", "Which one", "About"], rows: places.map((p) => ({attrs: `id="${placeId(p.from)}"`, cells: [p.from, p.how, p.which, `<b>${p.minutes}</b> min`]}))}));
};

export default {
  route: "/areas/", file: "areas/index.html", crumb: "Getting here", sky: "night",
  title: "Hijama near Brixton, Balham, Tooting and Croydon | Streatham",
  description: `One hijama clinic for South London, by Streatham station. Trains and buses from Brixton, Balham, Tooting, Norbury, Croydon and ${travel.places.length - 5} more places, with journey times.`,
  main: `
<section class="head maphead" data-sky="night" data-clear>
${map}
<div class="head-in"><h1>How long it takes to reach our hijama clinic</h1>
<p class="lead">We are one hijama (wet cupping) clinic, by Streatham station. Of the ${travel.places.length} places below, ${direct} are one train or one bus away.</p>
<div class="go">${ext(biz.googleMapsUrl, "Open directions in Google Maps", "btn")}</div></div>
<p class="credit">Map data © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap contributors</a></p>
</section>
<div class="wrap rows">
${trips("Under 20 minutes", 0, 20)}
${trips("20 to 29 minutes", 20, 30)}
${trips("30 minutes or more", 30, 1000)}
${row("Where the times come from", `<p>The Transport for London journey planner, for a Tuesday in January at about 11:00. They include the walk at each end. ${ext("https://tfl.gov.uk/plan-a-journey/", "Check your own journey")} on the day.</p>`)}
${row("Not on the list?", `<p>Look for a train to Streatham, or any of these buses: ${buses()}. They all stop at Streatham Station. ${link("/contact/", "See the map")}.</p><p>Every appointment is at the clinic.</p>${checkedLine("2026-12-22")}`)}
</div>
${next([["/contact/", "Find us", "Map, hours and phone"], ["/womens-hijama/", "Women", "Aisha, Leah and Fatuma"], ["/mens-hijama/", "Men", "Abu Layla"]])}
${closing()}`,
};
