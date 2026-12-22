import assert from "node:assert/strict";
import test from "node:test";
import {claimRules} from "../scripts/claim-rules.mjs";
import {everyPage, read, visibleText} from "./helpers.mjs";

const refusedBy = (text) => claimRules.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);

// The owner's rules (10 and 11 Nov 2026 and earlier), written as sentences so that a weaker rule is noticed.
const refused = [
  "We are a fully insured hijama clinic.",
  "Fully insured wet cupping in Streatham.",
  "Full insurance means you are protected.",
  "We use sterile equipment.",
  "Sterile cups and sterile blades every time.",
  "A female-only environment.",
  "Appointments take place in a private women-only room.",
  "This clinic space is reserved exclusively for men.",
  "The room is only for women.",
  "A lockable private room is ready for you.",
  "Together the practitioners bring over forty years of experience.",
  "A combined 45 years of experience.",
  "Between both practitioners there are thirty years.",
  "20+ years of hijama.",
  "Over 20 years in practice.",
  "We work to a clinical standard.",
  "100+ verified reviews",
  "100+ public reviews",
  "86+ reviews on Fresha",
  "Reviewed by Dr Someone.",
  "Clinic review by our lead practitioner.",
  "Jami at-Tirmidhi 2051 names the days.",
  "Hijama will detox your body.",
  "It removes toxins.",
  "Cupping cures back pain.",
  "Cupping heals injuries.",
  "Hijama treats migraines.",
  "Get pain relief today.",
  "Hijama relieves stress.",
  "Boost your immunity.",
  "It improves circulation.",
  "A painless session.",
  "Cupping is pain-free.",
  "The best hijama in London.",
  "The best practitioners.",
  "The number one hijama clinic.",
  "Award-winning cupping.",
  "We use glass cups.",
  '{"aggregateRating": {"ratingValue": 5, "reviewCount": 24}}',
  '<link href="https://fonts.googleapis.com/css2?family=Inter">',
];

const allowed = [
  "Aisha has 20 years’ experience. For women.",
  "Abu Layla: 10 years of experience",
  "Women see women. Men see men.",
  "The Prophet ﷺ named cupping among the best of treatments.",
  "Cupping is complementary care and is not a replacement for medical advice, diagnosis or treatment.",
  "Hepatitis B and C can spread when equipment is used on more than one person without being sterilised between them.",
  "Advisers, insurers, regulators, law-enforcement bodies or courts.",
  "Your security and your health information.",
  "4.9 on Google from 24 reviews",
  "“Sister Aisha is amazing cupping therapist, she is the best I had a cupping session with.”",
];

test("every claim the owner has ruled out is still refused", () => {
  for (const sentence of refused) assert.ok(refusedBy(sentence).length > 0, `no rule refuses: ${sentence}`);
});

test("true and careful sentences are not refused by mistake", () => {
  for (const sentence of allowed) assert.deepEqual(refusedBy(sentence), [], `wrongly refused: ${sentence}`);
});

test("no page and no text file carries a refused claim", () => {
  const files = [...everyPage().map(({file, source}) => [file, source]), ...["llms.txt", "llms-full.txt", "sunnah-days.ics"].map((file) => [file, read(file)])];
  assert.equal(files.length, 20);
  for (const [file, source] of files) {
    assert.deepEqual(refusedBy(source), [], `${file} carries a refused claim`);
    assert.deepEqual(refusedBy(visibleText(source)), [], `${file} carries a refused claim once the tags are gone`);
  }
});
