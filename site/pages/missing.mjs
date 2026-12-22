import {link} from "../lib/kit.mjs";
import {pick} from "../lib/parts.mjs";
export default {
  route: "/404.html", file: "404.html", noindex: true, sky: "night",
  title: "Page not found | Sincerity Cupping Clinic",
  description: "This page is not here any more. Book cupping, see prices, or find the clinic in Streatham.",
  main: `
<section class="head lost" data-sky="night" data-clear>
<img class="lostmoon" src="/assets/img/phase-17.webp" alt="" width="560" height="560">
<div class="head-in"><h1>That page is not here</h1>
<p class="lead">It may have moved. These will get you where you need to go.</p>
${pick()}
<ul class="links"><li>${link("/", "Home")}</li><li>${link("/services/", "Prices")}</li><li>${link("/blog/", "Guides")}</li><li>${link("/contact/", "Find us")}</li></ul></div>
</section>`,
};
