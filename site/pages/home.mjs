import {biz, reviews, buses, hours, plainDate, ext, link, wa} from "../lib/kit.mjs";
import {picture, pick, side, freshaNote, moons, qa} from "../lib/parts.mjs";

const steps = [
  ["First, we talk.", "In private. Ask anything you like. Together you agree where the cups will go, and nothing starts until you are ready.", "00"],
  ["Then the cups go on.", "You lie down. Clear, single-use cups are placed on your skin and a small hand pump draws the air out. We never use fire.", "11"],
  ["Then a small amount of blood.", "After a few minutes the cups come off. Your practitioner makes small, shallow openings with a single-use blade, and the cups go back on briefly.", "14"],
  ["Cleaned, dressed, done.", "The area is cleaned and covered, and you take written aftercare home. Then a quiet day: rest, water and light food.", "27"],
];

export default {
  route: "/",
  file: "index.html",
  title: "Hijama & Cupping Therapy in Streatham, London | From £45",
  description: "Hijama (wet cupping) at 330 Streatham High Road, by Streatham station. Women see women, men see men. Up to 10 cups for £45. See live times and book online.",
  body: "home",
  film: true,
 
  main: `
<section class="film" data-film data-clear data-sky="night" aria-label="What a session is like">
<div class="stage">
<div class="open">
${picture({name: "night-wide", tall: "night-tall", w: 1920, h: 1080, tw: 960, th: 1440, lazy: false, cls: "still"})}
<canvas aria-hidden="true"></canvas>
<div class="scrim"></div>
<div class="hero">
<h1><span class="big">You carry a lot. Put it down for forty minutes.</span> <span class="sub">Hijama (wet cupping) in Streatham, South London</span></h1>
<p class="proof">Sister Aisha: ${ext(reviews["aisha-mejri"].url, `${reviews["aisha-mejri"].score} from ${reviews["aisha-mejri"].count} reviews`)}</p>
${pick()}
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
<div class="pair">
${side("Women")}
${side("Men")}
</div>
${freshaNote()}
</div>
</section>

<section class="day say" data-sky="day">
<div class="wrap">
<h2 class="big">Sister Aisha has ${ext(reviews["aisha-mejri"].url, `${reviews["aisha-mejri"].count} reviews on Fresha`)}. The average is ${reviews["aisha-mejri"].score} out of 5.</h2>
<p class="big">Fatuma has ${ext(reviews.fatuma.url, `${reviews.fatuma.count}`)}, at ${reviews.fatuma.score}. On Google we have ${ext(reviews.google.url, `${reviews.google.count}`)}, at ${reviews.google.score}.</p>
<div class="quotes">
<figure><blockquote>“The room was clean with a lock on the door. I found it to be a relaxing experience.”</blockquote><figcaption>NudratB, on Fresha</figcaption></figure>
<figure><blockquote>“Sister Aisha is amazing cupping therapist, she is the best I had a cupping session with.”</blockquote><figcaption>Sumaya Ahmed Sayid, on Google</figcaption></figure>
</div>
<p class="note">We read these numbers on ${plainDate(reviews.checked)}. Follow each link to read every review yourself.</p>
</div>
</section>

<section class="kit" data-sky="day">
<div class="band"><div class="wrap"><h2>Your cups are used once. On you.</h2><p>Every client gets new cups and a new blade. Afterwards they are disposed of safely.</p></div></div>
<div class="scene" data-sky="day" data-clear>${picture({name: "kit-wide", w: 2000, h: 1100, alt: "Five clear cups standing in a row in morning light"})}</div>
</section>
<section class="day under" data-sky="day">
<div class="wrap"><ul class="checks"><li>New cups, used once</li><li>New blade, used once</li><li>New bed cover every time</li><li>Gloves on, every time</li></ul></div>
<div class="wrap qa">
<div><h2>What people ask first</h2></div>
<div>
${qa([
    ["Is hijama the same as cupping therapy?", ["Hijama is wet cupping, one kind of cupping therapy. The other kind, dry cupping, does not open the skin. The sessions you book here are wet cupping."]],
    ["Does it hurt?", ["People feel it differently. The cups pull firmly on the skin, and the openings are small and shallow. If anything feels uncomfortable, say so straight away and we will pause."]],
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
<div class="band"><div class="wrap"><h2>Want longer? Full body is £80.</h2><p>90 minutes for women, 80 for men. ${link("/full-body-cupping/", "See full body cupping")}</p></div></div>
<div class="scene" data-sky="day" data-clear>${picture({name: "five-wide", tall: "five-tall", w: 2400, h: 1100, tw: 1080, th: 1350, alt: "Five clear cups at sunset, with the sun behind the middle one"})}</div>
</section>

<section class="night sunnah" data-sky="night">
<div class="wrap">
<h2>The 17th, 19th and 21st.</h2>
<p>Many Muslims choose these three days of the Islamic month for hijama. This is how the moon looks on each. Any other day is allowed too.</p>
${moons()}
<p>${link("/sunnah-days/", "See every date to December 2027")}</p>
</div>
</section>

<section class="night place" data-sky="night">
<div class="wrap place-in">
<div><p class="sign" aria-hidden="true">330</p><h2>330 Streatham High Road, by Streatham station</h2></div>
<dl class="facts">
<div><dt>Address</dt><dd>${biz.address.street}, ${biz.address.locality} ${biz.address.postcode}</dd></div>
<div><dt>Train</dt><dd>Streatham station, about two minutes’ walk from the entrance</dd></div>
<div><dt>Bus</dt><dd>${buses()}</dd></div>
<div><dt>Hours</dt><dd>Monday to Friday ${hours.week}<br>Saturday and Sunday ${hours.weekend}</dd></div>
<div>${ext(biz.googleMapsUrl, `Open directions in Google Maps`, "btn line")}</div>
</dl>
</div>
</section>

<section class="night last" data-sky="night">
<div class="wrap">
<h2>Put it down for a while.</h2>
${pick()}
<p>A question first? ${ext(wa("Hello, I have a question about cupping."), "Message us on WhatsApp")}</p>
</div>
</section>`,
};
