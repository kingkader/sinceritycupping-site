// Words the clinic does not publish. scripts/check-site.mjs stops a release when one of these is found on a page, in a text file or in the source.
// Change a rule only with the owner's yes. tests/claim-rules.test.mjs holds sentences that must stay refused.
export const claimRules = [
  ["remote Google Font", /fonts\.googleapis\.com|fonts\.gstatic\.com/i],
  ["aggregate rating", /"(?:aggregateRating|ratingValue|reviewCount)"\s*:/i],
  ["verified review wording", /\b100\+\s+verified reviews\b/i],
  ["rounded review count", /\b\d+\+\s+(?:[a-z-]+\s+){0,2}reviews\b/i],
  ["unnamed review credit", /\b(?:Clinic review|Reviewed) by\b/i],
  ["unsupported insurance claim", /\bfully insured\b|\b(?:fully\s+)?insured (?:wet cupping|hijama|cupping|clinic|practitioners?)\b|\bfull insurance (?:means|signals)\b/i],
  ["unsupported sterile claim", /\bsterile (?:equipment|cups?|blades?|lancets?)\b/i],
  ["unsupported exclusive setting claim", /\b(?:female|women|woman|male|men|man)[ -]only\s+(?:environment|setting|clinic|room|space|premises)\b|\b(?:environment|setting|clinic|room|space|premises)\s+(?:is\s+)?(?:reserved\s+)?(?:exclusively|only)\s+for\s+(?:women|men|female|male)\b|\blockable private room\b/i],
  // Years for one named person are facts from the owner (11 Nov 2026). Added-up years stay banned.
  ["unsupported practitioner experience claim", /\b(?:combined|together|between (?:the|both) practitioners?)\b[^.!?]{0,80}\b(?:\d{2,}\+?|twenty|thirty|forty|fifty|sixty)\s+years?\b|\b(?:20\+|twenty-plus|over 20) years\b/i],
  ["unsupported standard claim", /\bclinical standard/i],
  ["health promise", /\bdetox\w*|\btoxins?\b|\bcures?\b|\bheals?\b|\btreats?\b|\bpain[- ]relief\b|\brelie(?:ve|f)s?\b|\bimmun(?:e|ity)\b|\bcirculation\b|\bpainless\b|\bpain[- ]free\b/i],
  ["ranking claim", /\bbest (?:hijama|cupping|clinic|practitioners?|therapists?)\b|\bbest in (?:London|Streatham|the UK)\b|\b(?:number one|no\.? ?1|leading|award[- ]winning) (?:hijama|cupping|clinic)\b/i],
  ["glass cup wording, the cups are single-use", /\bglass cups?\b|\bcupping glass(?:es)?\b/i],
  ["weak hadith source", /Tirmidhi\s*2051/i],
];
