import {biz, wet, full, reviews, buses, hoursLines, plainDate, ext, link} from "../lib/kit.mjs";
import {UNTIL} from "./sunnah-days.mjs";
import {picture, pick, opensFresha, soonest, side, bothPrices, freshaNote, moons, qa, closing} from "../lib/parts.mjs";

const steps = [
  ["First, we talk.", "In private. Ask anything you like. Together you agree where the cups will go, and nothing starts until you are ready.", "00"],
  ["Then the cups go on.", "You lie down. Clear, single-use cups are placed on your skin and a small hand pump draws the air out. We never use fire.", "11"],
  ["Then a small amount of blood.", "After a few minutes the cups come off. Your practitioner makes small, shallow cuts with a new blade, and the cups go back on briefly. You do not have to look.", "14"],
  ["Cleaned, covered, done.", "You go home with written aftercare advice. Then a quiet day: rest, water and light food.", "27"],
];

export const HURT = "It can. The cups pull firmly, and the cuts are small and shallow. Some people feel it more than others. If it is too much, say so and we stop.";
export default {
  route: "/",
  file: "index.html",
  title: `Hijama & Cupping Therapy in Streatham, London | From ${wet.price}`,
  description: `Hijama (wet cupping) clinic at 330 Streatham High Road, by Streatham station. Women see women, men see men. Up to ${wet.cups} cups for ${wet.price}. Book online.`,
  body: "home",
  film: true,
 
  main: `
<section class="film" data-film data-clear data-sky="night" data-end="#e4e7ec" aria-label="What a session is like">
<div class="stage">
<div class="view">
${picture({name: "night-wide", tall: "night-tall", w: 1920, h: 1080, tw: 960, th: 1440, lazy: false, cls: "still"})}
<canvas aria-hidden="true"></canvas>
<div class="scrim"></div>
<div class="hero">
<h1><span class="big">You carry a lot. Put it down for forty minutes.</span> <span class="sub">Hijama (wet cupping) in Streatham, South London</span></h1>
<p class="proof">Aisha, for women: ${ext(reviews["aisha-mejri"].url, `${reviews["aisha-mejri"].score} from ${reviews["aisha-mejri"].count} reviews`)}</p>
${pick()}
${opensFresha}
</div>
</div>
<ol class="acts" data-sky="night">
${steps.map(([title, text, frame], i) => `<li class="act${i === 3 ? " light" : ""}"><img src="/assets/img/step-${frame}.webp" alt="" width="640" height="720" loading="lazy" decoding="async"><h2>${title}</h2><p>${text}</p></li>`).join("\n")}
</ol>
</div>
</section>

<section class="day first" id="book" data-sky="day">
<div class="wrap">
<h2>Women see women. Men see men.</h2>
<div class="quick">${soonest("Women")}${soonest("Men")}</div>
<p class="or">Or choose who you see</p>
<div class="pair">
${side("Women", `<p>${link("/womens-hijama/", "Hijama for women: what to know")}</p>`)}
${side("Men", `<p>${link("/mens-hijama/", "Hijama for men: what to know")}</p>`)}
</div>
${bothPrices()}
${freshaNote()}
</div>
</section>

<section class="day say" data-sky="day">
<div class="wrap">
<h2 class="big">Aisha: ${reviews["aisha-mejri"].score} from ${ext(reviews["aisha-mejri"].url, `${reviews["aisha-mejri"].count} reviews on Fresha`)}.</h2>
<p class="big">Fatuma: ${reviews.fatuma.score} from ${ext(reviews.fatuma.url, `${reviews.fatuma.count} reviews on Fresha`)}.</p>
<p class="big">Our clinic: ${reviews.google.score} from ${ext(reviews.google.url, `${reviews.google.count} reviews on Google`)}.</p>
<div class="quotes">
<figure><blockquote>“The room was clean with a lock on the door. I found it to be a relaxing experience.”</blockquote><figcaption>NudratB, on Fresha</figcaption></figure>
<figure><blockquote>“Sister Aisha is amazing cupping therapist, she is the best I had a cupping session with.”</blockquote><figcaption>Sumaya Ahmed Sayid, on Google</figcaption></figure>
</div>
<p class="note">Checked on ${plainDate(reviews.checked)}. ${link("/about/", "Meet the team")}.</p>
</div>
</section>

<section class="kit" data-sky="day">
<div class="band"><div class="wrap"><h2>Your cups are used once. On you.</h2><p>You get new cups and a new blade. We throw them away safely afterwards.</p></div></div>
<div class="scene" data-sky="day" data-clear>${picture({name: "kit-wide", w: 2000, h: 1100, alt: "Five clear cups standing in a row in morning light"})}</div>
</section>
<section class="day under" data-sky="day">
<div class="wrap"><ul class="checks"><li>New cups, used once</li><li>New blade, used once</li><li>New bed cover every time</li><li>Gloves on, every time</li></ul></div>
<div class="wrap qa">
<div><h2>What people ask first</h2></div>
<div>
${qa([
    ["Is hijama the same as cupping therapy?", ["Hijama is wet cupping, one kind of cupping therapy. The other kind, dry cupping, does not open the skin. The sessions you book here are wet cupping."]],
    ["Does it work?", [`Research is limited, and most of it is low quality. So we make no medical promises. ${ext("https://www.nccih.nih.gov/health/cupping", "Read the NCCIH summary")} and decide for yourself.`]],
    ["Does it hurt?", [HURT]],
    ["Will it leave marks?", ["Yes. You will have round marks, a little like bruises. They usually fade in 3 to 10 days. Some can last longer."]],
    ["What should I wear?", ["Loose, comfortable clothes. The areas being cupped need to be uncovered."]],
    ["Can I eat before I come?", ["Not for six hours before. Keep drinking water.", "If you have diabetes or take insulin, ask your doctor before you fast."]],
    ["Do I need to be Muslim?", ["No. People of every faith and background are welcome. Hijama is simply the Arabic name for wet cupping."]],
    ["Who should ask a doctor first?", [`Anyone who is pregnant, takes blood-thinning medicine, has a bleeding disorder or severe anaemia, or is having chemotherapy. ${link("/is-hijama-safe/", "See the full list")}.`]],
  ])}
<p class="note">${link("/first-visit/", "Your first visit, step by step")}</p>
</div>
</div>
</section>

<section class="dusk" data-sky="day">
<div class="band"><div class="wrap"><h2>Want longer? Full body is ${full.price}.</h2><p>${full.women} minutes for women, ${full.men} for men. ${link("/full-body-cupping/", "See full body cupping")}</p></div></div>
<div class="scene" data-sky="day" data-clear>${picture({name: "five-wide", tall: "five-tall", w: 2400, h: 1100, tw: 1080, th: 1350, alt: "Five clear cups at sunset, with the sun behind the middle one"})}</div>
</section>

<section class="night sunnah" data-sky="night">
<div class="wrap">
<h2>The 17th, 19th and 21st.</h2>
<p>Many Muslims choose these three days of the Islamic month for hijama. This is how the moon looks on each. Any other day is allowed too.</p>
${moons()}
<p>${link("/sunnah-days/", `See every date to ${UNTIL}`)}</p>
</div>
</section>

<section class="night place" data-sky="night">
<div class="wrap place-in">
<div><p class="sign" aria-hidden="true">330</p><h2>330 Streatham High Road, by Streatham station</h2><p class="near">Our hijama clinic is one direct bus or train from Balham, Brixton, Tooting, Norbury, Clapham and Croydon. ${link("/areas/", "See journey times")}.</p></div>
<div><dl class="facts">
<div><dt>Address</dt><dd>${biz.address.street}, ${biz.address.locality} ${biz.address.postcode}</dd></div>
<div><dt>Train</dt><dd>Streatham station, about two minutes’ walk from the entrance</dd></div>
<div><dt>Bus</dt><dd>${buses()}</dd></div>
<div><dt>Hours</dt><dd>${hoursLines}</dd></div>
</dl>
<p class="way">${ext(biz.googleMapsUrl, `Open directions in Google Maps`, "btn line")}</p></div>
</div>
</section>

${closing({title: "Put it down for forty minutes."})}`,
};
