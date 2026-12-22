import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import fs from "node:fs";
import {createHash} from "node:crypto";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {anchors, clinicId, data, decode, escapeRegExp, everyPage, fileFor, guides, headingOf, mainOf, metaDescription, nccih, nodesOfType, origin, page, read, root, routes, shellOf, visibleText} from "./helpers.mjs";

const generatorPath = path.join(root, "scripts", "generate-articles.mjs");
const business = data("business");

const rendererRetired = /automatic article rendering is retired.*direct static edits.*human review/is;

const bannedClaims = [
  /\b(?:20\+|twenty-plus|over 20) years\b/i,
  /\blockable private room\b/i,
  /\bfully insured hijama clinic\b/i,
  /\bfull insurance (?:means|signals)\b/i,
  /clinical standard/i,
  /\bsterile (?:equipment|cups?|blades?|lancets?)\b/i,
];

const unsupportedTravelClaimPatterns = [
  /\b(?:A|B|M)\d{1,4}\b/i,
  /\b(?:Northern|Victoria|Piccadilly|Central|District|Jubilee|Circle|Elizabeth|Metropolitan|Bakerloo|Overground|DLR)\s+line\b/i,
  /\b(?:bus(?:es)?|rail|train|road|car)\b[^.!?]{0,100}\b(?:via|through|towards|follow(?:s|ed)?|runs?|connect(?:s|ions?)?|one\s+(?:rail|train)\s+stop)\b/i,
  /\b(?:via|through|towards|follow(?:s|ed)?|runs?|connect(?:s|ions?)?)\b[^.!?]{0,100}\b(?:bus(?:es)?|rail|train|road|car)\b/i,
  /\b(?:routes?|journeys?)\s+(?:via|through)\s+[A-Z][^,.!?]{1,60}/,
  /\b(?:walk(?:ing)?|journey|travel|drive)\b[^.!?]{0,60}\b\d+(?:\.\d+)?\s*(?:minutes?|mins?|hours?|miles?|kilometres?|kilometers?|km)\b/i,
  /\b\d+(?:\.\d+)?\s*(?:minutes?|mins?|hours?|miles?|kilometres?|kilometers?|km)\b[^.!?]{0,60}\b(?:walk(?:ing)?|journey|travel|drive)\b/i,
  /\b(?:published (?:local )?(?:route notes|road description)|school-run traffic|roads? can be busier|traffic[^.!?]{0,40}add time|parking is not guaranteed|onsite parking)\b/i,
];

/** What a page says for itself, without the booking section that closes every page. */
const ownWords = (route) => visibleText(mainOf(page(route)).replace(/<section class="last"[\s\S]*?<\/section>/g, ""));
const recordOf = (route) => nodesOfType(page(route), "Article")[0];

function normalizedWords(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9£]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function shingles(value, size = 5) {
  const words = normalizedWords(value);
  const result = new Set();
  for (let index = 0; index <= words.length - size; index += 1) {
    result.add(words.slice(index, index + size).join(" "));
  }
  return result;
}

function jaccard(left, right) {
  let intersection = 0;
  for (const value of left) if (right.has(value)) intersection += 1;
  return intersection / (left.size + right.size - intersection);
}

function makeGeneratorFixture({fixtureTopics = [], fixtureManifest = []} = {}) {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), "sincerity-generator-"));
  fs.mkdirSync(path.join(fixture, "data"), {recursive: true});
  fs.mkdirSync(path.join(fixture, "articles"), {recursive: true});
  fs.mkdirSync(path.join(fixture, "blog"), {recursive: true});

  const fixtureBusiness = structuredClone(business);

  fs.writeFileSync(path.join(fixture, "data", "business.json"), `${JSON.stringify(fixtureBusiness, null, 2)}\n`);
  fs.writeFileSync(path.join(fixture, "data", "article-topics.json"), `${JSON.stringify(fixtureTopics, null, 2)}\n`);
  fs.writeFileSync(path.join(fixture, "data", "article-manifest.json"), `${JSON.stringify(fixtureManifest, null, 2)}\n`);
  fs.writeFileSync(path.join(fixture, "data", "page-modified.json"), `${JSON.stringify(data("page-modified"), null, 2)}\n`);
  fs.writeFileSync(path.join(fixture, "blog", "index.html"), "UNCHANGED BLOG");
  return fixture;
}

function runGenerator(fixture, ...args) {
  return spawnSync(process.execPath, [generatorPath, ...args], {
    cwd: fixture,
    encoding: "utf8",
  });
}

function seedOutputSentinels(fixture) {
  const relativePaths = [
    "data/article-manifest.json",
    "blog/index.html",
    "sitemap.xml",
    "llms.txt",
    "llms-full.txt",
    "articles/existing/index.html",
  ];
  fs.mkdirSync(path.join(fixture, "articles", "existing"), {recursive: true});
  for (const relativePath of relativePaths.filter((item) => !item.startsWith("data/") && item !== "blog/index.html")) {
    fs.writeFileSync(path.join(fixture, relativePath), `SENTINEL ${relativePath}\n`);
  }
  return new Map(relativePaths.map((relativePath) => [
    relativePath,
    fs.readFileSync(path.join(fixture, relativePath)),
  ]));
}

function assertSentinelsUnchanged(fixture, before) {
  for (const [relativePath, expected] of before) {
    assert.deepEqual(
      fs.readFileSync(path.join(fixture, relativePath)),
      expected,
      `mutated ${relativePath}`,
    );
  }
}

// ---------- The old article writer stays locked: nothing may publish a page by itself ----------

test("automatic new-topic publishing is disabled before any write for harmless and risky inputs", (t) => {
  const cases = [
    {
      label: "harmless explicit count",
      args: ["--count=1"],
      text: "A harmless operational guide.",
    },
    {
      label: "harmless larger count",
      args: ["--count=3"],
      text: "Another harmless operational guide.",
    },
    {
      label: "harmless implicit default",
      args: [],
      text: "A harmless default-invocation guide.",
    },
    {
      label: "non-rerender count zero",
      args: ["--count=0"],
      text: "A harmless non-rerender guide.",
    },
    {
      label: "non-canonical zero",
      args: ["--count=0.0", "--rerender"],
      text: "A harmless non-canonical-count guide.",
    },
    {
      label: "zero-padded count",
      args: ["--count=00", "--rerender"],
      text: "A harmless zero-padded-count guide.",
    },
    {
      label: "negative count",
      args: ["--count=-1", "--rerender"],
      text: "A harmless negative-count guide.",
    },
    {
      label: "non-numeric count",
      args: ["--count=not-a-number", "--rerender"],
      text: "A harmless non-numeric-count guide.",
    },
    {
      label: "conflicting duplicate counts",
      args: ["--count=1", "--count=0", "--rerender"],
      text: "A harmless duplicate-count guide.",
    },
    {
      label: "risky paraphrase",
      args: ["--count=1"],
      text: "Have cupping twice per year.",
    },
  ];

  for (const [index, item] of cases.entries()) {
    const slug = `new-topic-disabled-${index}`;
    const topic = {
      slug,
      title: "New topic fixture",
      keyword: "new topic fixture",
      intent: "test",
      service: "Wet cupping",
      area: "London",
      angle: item.text,
      summary: "A publishing lockout fixture.",
    };
    const fixture = makeGeneratorFixture({fixtureTopics: [topic]});
    const before = seedOutputSentinels(fixture);
    t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

    const result = runGenerator(fixture, ...item.args);

    assert.notEqual(result.status, 0, `${item.label}: generator unexpectedly succeeded`);
    assert.match(result.stderr, rendererRetired);
    assertSentinelsUnchanged(fixture, before);
    assert.equal(fs.existsSync(path.join(fixture, "articles", slug, "index.html")), false);
  }
});

test("disabled publishing exits before reading project files", (t) => {
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), "sincerity-empty-generator-"));
  t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

  const result = runGenerator(fixture, "--count=1");

  assert.notEqual(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stderr, rendererRetired);
  assert.doesNotMatch(result.stderr, /ENOENT|business\.json|article-topics/i);
  assert.deepEqual(fs.readdirSync(fixture), []);
});

test("reviewed rerender rejects unsafe slugs before any write or path escape", (t) => {
  const unsafeSlugs = [
    "../areas/balham",
    "/absolute/article",
    "%2e%2e%2fareas%2fbalham",
    "nested/article",
    "Uppercase-Slug",
  ];

  for (const unsafeSlug of unsafeSlugs) {
    const record = {
      slug: unsafeSlug,
      title: "Unsafe slug fixture",
      summary: "A safe summary paired with an unsafe storage path.",
      date: "2025-01-02",
      modified: "2026-07-21",
    };
    const topic = {
      ...record,
      keyword: "unsafe slug fixture",
      intent: "test",
      service: "Wet cupping",
      area: "London",
      angle: "safe fixture content",
    };
    delete topic.date;
    delete topic.modified;
    const fixture = makeGeneratorFixture({fixtureTopics: [topic], fixtureManifest: [record]});
    const areaPath = path.join(fixture, "areas", "balham", "index.html");
    fs.mkdirSync(path.dirname(areaPath), {recursive: true});
    fs.writeFileSync(areaPath, "AREA SENTINEL\n");
    const before = seedOutputSentinels(fixture);
    const areaBefore = fs.readFileSync(areaPath);
    t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

    const result = runGenerator(fixture, "--count=0", "--rerender");

    assert.notEqual(result.status, 0, `${unsafeSlug}: generator unexpectedly succeeded`);
    assert.match(result.stderr, rendererRetired);
    assertSentinelsUnchanged(fixture, before);
    assert.deepEqual(fs.readFileSync(areaPath), areaBefore, `${unsafeSlug}: area path was mutated`);
  }
});

test("reviewed rerender rejects duplicate topic and manifest slugs before any write", (t) => {
  const record = {
    slug: "duplicate-slug-fixture",
    title: "Duplicate slug fixture",
    summary: "A safe duplicate-slug validation fixture.",
    date: "2025-01-02",
    modified: "2026-07-21",
  };
  const topic = {
    slug: record.slug,
    title: record.title,
    summary: record.summary,
    keyword: "duplicate slug fixture",
    intent: "test",
    service: "Wet cupping",
    area: "London",
    angle: "safe fixture content",
  };
  const cases = [
    {label: "topic", fixtureTopics: [topic, structuredClone(topic)], fixtureManifest: [record]},
    {label: "manifest", fixtureTopics: [topic], fixtureManifest: [record, structuredClone(record)]},
  ];

  for (const item of cases) {
    const fixture = makeGeneratorFixture(item);
    const before = seedOutputSentinels(fixture);
    t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

    const result = runGenerator(fixture, "--count=0", "--rerender");

    assert.notEqual(result.status, 0, `${item.label}: generator unexpectedly succeeded`);
    assert.match(result.stderr, rendererRetired);
    assertSentinelsUnchanged(fixture, before);
  }
});

test("operator surfaces validate committed static articles without rendering or publishing", () => {
  const packageJson = JSON.parse(read("package.json"));
  const workflow = read(".github/workflows/seo-articles.yml");
  const bespokeWrapper = read("scripts/write-article.mjs");

  assert.equal("generate:articles" in packageJson.scripts, false);
  assert.equal("rerender:articles" in packageJson.scripts, false);

  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /npm test/);
  assert.match(workflow, /npm run build/);
  assert.match(workflow, /npm run check:dist/);
  assert.match(workflow, /git diff --exit-code/);
  assert.doesNotMatch(workflow, /generate-articles|write-article|rerender|\bschedule:|\bcron:|git-auto-commit|pages deploy|wrangler/i);

  assert.doesNotMatch(bespokeWrapper, /spawnSync|--bespoke/);
  assert.match(bespokeWrapper, /(?:manual|human) review/i);
});

test("retired renderer rejects reviewed data containing a direct retired claim without writes", (t) => {
  const badTopic = {
    slug: "unsafe-fixture",
    title: "Unsafe fixture",
    keyword: "unsafe fixture",
    intent: "test",
    service: "Wet cupping",
    area: "London",
    angle: "normally settles within 24 to 48 hours",
    summary: "A deliberately unsafe publishing fixture.",
  };
  const record = {
    slug: badTopic.slug,
    title: badTopic.title,
    summary: badTopic.summary,
    date: "2025-01-02",
    modified: "2026-07-21",
  };
  const fixture = makeGeneratorFixture({fixtureTopics: [badTopic], fixtureManifest: [record]});
  const before = seedOutputSentinels(fixture);
  t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

  const result = runGenerator(fixture, "--count=0", "--rerender", "--date=2099-12-31");

  assert.equal(result.status, 1, result.stderr || result.stdout);
  assert.match(result.stderr, rendererRetired);
  assertSentinelsUnchanged(fixture, before);
  assert.equal(fs.existsSync(path.join(fixture, "articles", "unsafe-fixture", "index.html")), false);
});

test("retired renderer cannot publish lunar-date variants", (t) => {
  const variants = [
    "17th 19th 21st",
    "17th, 19th and 21st",
    "17th, 19th, and 21st",
    "17, 19, & 21",
  ];

  for (const [index, angle] of variants.entries()) {
    const slug = `unsafe-religious-fixture-${index}`;
    const badTopic = {
      slug,
      title: "Unsafe religious fixture",
      keyword: "unsafe religious fixture",
      intent: "test",
      service: "Wet cupping",
      area: "London",
      angle,
      summary: "A deliberately unsafe publishing fixture.",
    };
    const record = {
      slug,
      title: badTopic.title,
      summary: badTopic.summary,
      date: "2025-01-02",
      modified: "2026-07-21",
    };
    const fixture = makeGeneratorFixture({fixtureTopics: [badTopic], fixtureManifest: [record]});
    const before = seedOutputSentinels(fixture);
    t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

    const result = runGenerator(fixture, "--count=0", "--rerender", "--date=2099-12-31");

    assert.equal(result.status, 1, `${angle}: ${result.stderr || result.stdout}`);
    assert.match(result.stderr, rendererRetired);
    assertSentinelsUnchanged(fixture, before);
    assert.equal(fs.existsSync(path.join(fixture, "articles", slug, "index.html")), false);
  }
});

test("retired renderer cannot publish paraphrased care rules", (t) => {
  const variants = [
    "avoid showers for 24 hours",
    "avoid dairy after cupping",
    "do not bathe or wash the area after cupping",
    "skip the gym and exercise after hijama",
    "avoid meat after the appointment",
    "recovery takes 24 hours",
    "rest for 48 hours after hijama",
    "quarterly cupping sessions",
    "return monthly for hijama",
    "wait six weeks postpartum",
    "clients can normally drive after cupping",
    "clients with diabetes can book treatment",
    "people on blood thinners should avoid a session",
    "Tirmidhi 2051",
    "Sunnah dates for cupping",
    "Refrain from showering",
    "Recovery takes two days",
    "Book cupping every six weeks",
    "Do not book until six weeks after giving birth",
    "Driving home is safe",
    "Sterilised instruments are used",
    "Recovery takes 72 hours",
    "Have two sessions per year",
    "Avoid workouts after hijama",
    "Equipment is sterile",
  ];

  for (const [index, unsafeText] of variants.entries()) {
    const slug = `unsafe-paraphrase-${index}`;
    const badTopic = {
      slug,
      title: "Unsafe paraphrase fixture",
      keyword: "unsafe paraphrase fixture",
      intent: "test",
      service: "Wet cupping",
      area: "London",
      angle: "claim-gate test",
      summary: "A deliberately unsafe publishing fixture.",
      content: {
        answer: {heading: "Unsafe answer", text: unsafeText},
        sections: [
          {heading: "Section one", paragraphs: ["Safe fixture text."]},
          {heading: "Section two", paragraphs: ["Safe fixture text."]},
        ],
      },
    };
    const record = {
      slug,
      title: badTopic.title,
      summary: badTopic.summary,
      date: "2025-01-02",
      modified: "2026-07-21",
    };
    const fixture = makeGeneratorFixture({fixtureTopics: [badTopic], fixtureManifest: [record]});
    const before = seedOutputSentinels(fixture);
    t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

    const result = runGenerator(fixture, "--count=0", "--rerender", "--date=2099-12-31");

    assert.notEqual(result.status, 0, `${unsafeText}: generator unexpectedly succeeded`);
    assert.match(result.stderr, rendererRetired);
    assertSentinelsUnchanged(fixture, before);
    assert.equal(fs.existsSync(path.join(fixture, "articles", slug, "index.html")), false);
  }
});

test("bespoke publishing is disabled before any write for harmless and risky HTML", (t) => {
  const variants = [
    "<p>A harmless operational article.</p>",
    "<p>Do <strong>not</strong> exercise after cupping.</p>",
    "<p>Do not<br>exercise after hijama.</p>",
  ];

  for (const [index, html] of variants.entries()) {
    const fixture = makeGeneratorFixture();
    const before = seedOutputSentinels(fixture);
    const slug = `unsafe-bespoke-${index}`;
    const payloadPath = path.join(fixture, "unsafe-bespoke.json");
    fs.writeFileSync(payloadPath, `${JSON.stringify({
      slug,
      title: "Unsafe bespoke fixture",
      summary: "A deliberately unsafe bespoke fixture.",
      date: "2099-12-31",
      html: `<h2>The answer</h2>${html}`,
    })}\n`);
    t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

    const result = runGenerator(fixture, "--count=0", `--bespoke=${payloadPath}`);

    assert.notEqual(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stderr, rendererRetired);
    assertSentinelsUnchanged(fixture, before);
    assert.equal(fs.existsSync(path.join(fixture, "articles", slug, "index.html")), false);
  }
});

test("an empty bespoke flag is still rejected before any write", (t) => {
  const fixture = makeGeneratorFixture();
  const before = seedOutputSentinels(fixture);
  t.after(() => fs.rmSync(fixture, {recursive: true, force: true}));

  const result = runGenerator(fixture, "--count=0", "--rerender", "--bespoke=");

  assert.notEqual(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stderr, rendererRetired);
  assertSentinelsUnchanged(fixture, before);
});

// ---------- The six guides ----------

test("each guide's record says what the page says, and nobody is credited with a check they did not make", () => {
  for (const route of guides) {
    const html = page(route);
    const [article, ...others] = nodesOfType(html, "Article");
    assert.ok(article && !others.length, `${route}: one Article record`);
    assert.equal(article.headline, headingOf(html), `${route}: headline is not the heading`);
    assert.equal(article.description, metaDescription(html), `${route}: description drift`);
    assert.deepEqual(article.author, {"@id": clinicId}, `${route}: author`);
    assert.deepEqual(article.publisher, {"@id": clinicId}, `${route}: publisher`);
    assert.equal(article.mainEntityOfPage["@id"], `${origin}${route}#page`, `${route}: main page`);
    for (const field of ["contributor", "reviewedBy", "reviewer"]) assert.equal(field in article, false, `${route}: unverified ${field}`);
    assert.doesNotMatch(visibleText(html), /\b(?:(?:Clinic|Medical|Clinical) review|(?:Medically |Clinically )?Reviewed) by\b/i, `${route}: unverified review credit`);
    assert.match(ownWords(route), /Written by Sincerity Cupping Clinic ?\. Last checked \d{1,2} [A-Z][a-z]+ \d{4} ?\./, `${route}: who wrote it, and when it was last checked`);
    assert.match(Object.values(shellOf(html)).join("\n"), /href="\/#book"/, `${route}: generic booking link`);
  }
  assert.doesNotMatch(read("scripts/generate-articles.mjs"), /Clinic review by|"contributor"\s*:/i);
});

test("every source a guide claims is a link you can press, and every outside link is a named source", () => {
  const ours = /^https:\/\/(?:www\.fresha\.com|wa\.me|www\.google\.com\/maps)/;
  for (const route of guides) {
    const claimed = new Set((recordOf(route).citation ?? []).map(({url}) => url));
    const shown = new Set(anchors(mainOf(page(route))).map(({href}) => href).filter((href) => /^https?:/.test(href) && !ours.test(href)));
    assert.ok(claimed.size >= 1, `${route}: no source`);
    assert.deepEqual([...shown].sort(), [...claimed].sort(), `${route}: sources shown and sources claimed differ`);
  }
  for (const route of ["/is-hijama-safe/", "/what-is-hijama/", "/articles/how-to-prepare-for-hijama/"]) assert.ok((recordOf(route).citation).some(({url}) => url === nccih), `${route}: NCCIH source`);
});

test("the clinic's own advice stands word for word", () => {
  const prepare = ownWords("/articles/how-to-prepare-for-hijama/");
  const aftercare = ownWords("/aftercare/");
  const days = ownWords("/sunnah-days/");
  assert.match(prepare, /Nothing to eat for six hours before\. Keep drinking water\. Wear loose clothes\./);
  assert.match(aftercare, /Keep the cupped areas dry for 6 to 12 hours\. Leave hard exercise for two to three days\. The marks usually fade in 3 to 10 days, and some take longer\./);
  assert.match(aftercare, /No smoking, no alcohol, and no sexual intercourse for 24 hours\./);
  assert.match(days, /A hadith in Sunan Abi Dawud names the 17th, 19th and 21st for cupping \( ?3861 ?, graded hasan by al-Albani\)\./);
  assert.match(page("/sunnah-days/"), /<a href="https:\/\/sunnah\.com\/abudawud:3861"[^>]*>3861<\/a>/);
  // The same facts wherever they are repeated: no page may give another number.
  for (const route of routes) {
    const text = visibleText(mainOf(page(route)));
    for (const [, hours] of text.matchAll(/\b(\w+) hours (?:without food|before[^.]{0,20} (?:eat|food))/gi)) assert.match(hours, /^(?:six|6)$/i, `${route}: ${hours} hours without food`);
    for (const [found, from, to] of text.matchAll(/\b(\w+) to (\w+) days\b/gi)) assert.match(`${from} to ${to}`, /^(?:two to three|3 to 10)$/i, `${route}: ${found}`);
  }
});

test("guides leave travel to the Getting here page and give no route facts of their own", () => {
  for (const route of guides) for (const pattern of unsupportedTravelClaimPatterns) assert.doesNotMatch(ownWords(route), pattern, `${route}: unsupported route claim ${pattern}`);
});

test("no two pages are near copies of each other", () => {
  const corpora = routes.map((route) => ({route, shingles: shingles(ownWords(route))}));
  for (const {route, shingles: own} of corpora) assert.ok(own.size > 100, `${route}: only ${own.size} runs of words to compare`);
  for (let left = 0; left < corpora.length; left += 1) {
    for (let right = left + 1; right < corpora.length; right += 1) {
      const score = jaccard(corpora[left].shingles, corpora[right].shingles);
      assert.ok(score <= 0.3, `${corpora[left].route} and ${corpora[right].route} share ${Math.round(score * 100)}% of their wording`);
    }
  }
});

test("no page, page source or text file brings back a retired claim", () => {
  const sources = [
    ...routes.map((route) => [fileFor(route), page(route)]),
    ["404.html", read("404.html")], ["llms.txt", read("llms.txt")], ["llms-full.txt", read("llms-full.txt")], ["sunnah-days.ics", read("sunnah-days.ics")],
    ...["pages", "lib"].flatMap((folder) => fs.readdirSync(path.join(root, "site", folder)).map((name) => [`site/${folder}/${name}`, read(`site/${folder}/${name}`)])),
  ];
  assert.ok(sources.length > 36, "sources are missing");
  for (const [label, source] of sources) for (const pattern of bannedClaims) assert.doesNotMatch(source, pattern, `${label} contains ${pattern}`);
});

test("the guides page lists every guide once, with its own heading", () => {
  const list = mainOf(page("/blog/"));
  for (const route of guides) {
    const links = anchors(list).filter(({href}) => href === route);
    assert.equal(links.length, 1, `${route}: listed ${links.length} times`);
  }
  for (const {href} of anchors(list)) if (href.startsWith("/articles/")) assert.ok(guides.includes(href), `${href}: not a guide`);
});

test("all published pages are regular static files rather than links", () => {
  for (const file of [...routes.map(fileFor), "404.html"]) {
    let place = root;
    for (const part of file.split("/")) {
      place = path.join(place, part);
      assert.equal(fs.lstatSync(place).isSymbolicLink(), false, `linked path: ${file}`);
    }
    assert.ok(fs.lstatSync(place).isFile(), `not a file: ${file}`);
  }
});

// ---------- Dates, hours and the files for machines ----------

test("page dates come only from the stored list, and none is in the future", () => {
  const stored = data("page-modified");
  assert.deepEqual(Object.keys(stored), routes, "one stored date for every page, in order");
  const today = new Date(Date.now() + 14 * 36e5).toISOString().slice(0, 10); // the furthest-ahead time zone
  const sitemap = read("sitemap.xml");
  assert.equal(sitemap.match(/<lastmod>/g).length, routes.length);
  for (const [route, modified] of Object.entries(stored)) {
    assert.match(modified, /^\d{4}-\d{2}-\d{2}$/, route);
    assert.ok(modified <= today, `${route}: ${modified} has not happened yet`);
    assert.equal(sitemap.split(`<loc>${origin}${route}</loc><lastmod>${modified}</lastmod>`).length - 1, 1, `${route}: sitemap date drift`);
    const [record] = ["WebPage", "AboutPage", "ContactPage", "CollectionPage"].flatMap((type) => nodesOfType(page(route), type)).filter((node) => node["@id"] === `${origin}${route}#page`);
    assert.equal(record?.dateModified, modified, `${route}: record date drift`);
  }
  for (const route of guides) {
    const article = recordOf(route);
    assert.equal(article.dateModified, stored[route], `${route}: article date drift`);
    assert.match(article.datePublished, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(article.datePublished <= article.dateModified, `${route}: published after it was changed`);
  }
  assert.equal(recordOf("/articles/how-to-prepare-for-hijama/").datePublished, "2026-11-10", "the older guide keeps its first date");
});

test("committed hours labels, schema and LLM facts derive from business data", () => {
  assert.deepEqual(
    business.openingHours.map((entry) => entry.day),
    ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    "business opening hours must contain each weekday once, in order",
  );
  const weekday = business.openingHours.slice(0, 5);
  const weekend = business.openingHours.slice(5);
  const {opens, closes} = weekday[0];
  const {opens: weOpens, closes: weCloses} = weekend[0];
  for (const value of [opens, closes, weOpens, weCloses]) assert.match(value, /^\d{2}:\d{2}$/);
  assert.ok(weekday.every((entry) => entry.opens === opens && entry.closes === closes), "weekday hours must match");
  assert.ok(weekend.every((entry) => entry.opens === weOpens && entry.closes === weCloses), "weekend hours must match");

  for (const route of routes) {
    const footer = visibleText(shellOf(page(route)).footer);
    assert.match(footer, new RegExp(`${opens}.{1,4}${closes}`), `${route}: weekday hours in the footer`);
    assert.match(footer, new RegExp(`${weOpens}.{1,4}${weCloses}`), `${route}: weekend hours in the footer`);
  }
  for (const route of ["/", "/contact/"]) {
    const [clinic] = nodesOfType(page(route), "HealthAndBeautyBusiness");
    const said = clinic.openingHoursSpecification.flatMap((entry) => [entry.dayOfWeek].flat().map((day) => [day.replace("https://schema.org/", ""), entry.opens, entry.closes]));
    assert.deepEqual(said, business.openingHours.map((entry) => [entry.day, entry.opens, entry.closes]), `${route}: hours in the record`);
  }
  const fact = new RegExp(`Opening hours: Monday to Friday ${opens}[–-]${closes}, Saturday and Sunday ${weOpens}[–-]${weCloses}`);
  assert.match(read("llms.txt").replace(/ to (?=\d)/g, "–"), fact);
  assert.match(read("llms-full.txt").replace(/ to (?=\d)/g, "–"), fact);
});

test("the one day a year the clinic is shut is said to people, to Google and to AI assistants, and nothing says any other day is shut", () => {
  const said = [...new Set(business.closedDates.map((day) => day.slice(5)))];
  assert.deepEqual(said, ["12-25"], "the owner, 22 December 2026: closed on 25 December and on no other day");
  for (const route of routes) assert.match(visibleText(shellOf(page(route)).footer), /Closed only on 25 December\b/, `${route}: footer`);
  assert.match(visibleText(page("/contact/")), /We close on one day a year, 25 December\. Bank holidays and New Year are normal days\./);
  for (const route of ["/", "/contact/"]) {
    const [clinic] = nodesOfType(page(route), "HealthAndBeautyBusiness");
    assert.deepEqual(clinic.specialOpeningHoursSpecification.map(({validFrom, validThrough, opens, closes}) => [validFrom, validThrough, opens, closes]), business.closedDates.map((day) => [day, day, "00:00", "00:00"]), `${route}: the record for Google`);
  }
  for (const file of ["llms.txt", "llms-full.txt"]) assert.match(read(file), /Closed only on 25 December: bank holidays and New Year are normal days/, file);
});

test("LLM files publish exact service facts and the complete safe catalogue", () => {
  const llms = read("llms.txt");
  const llmsFull = read("llms-full.txt");
  for (const fact of [
    "Women: Women's wet cupping — £45, 45 minutes",
    "Men: Men's wet cupping — £45, 40 minutes",
    "Women: Full body cupping — £80, 90 minutes",
    "Men: Full body cupping — £80, 80 minutes",
  ]) for (const [name, source] of Object.entries({"llms.txt": llms, "llms-full.txt": llmsFull})) assert.match(source, new RegExp(escapeRegExp(fact)), `${name}: ${fact}`);
  for (const route of routes) {
    const description = metaDescription(page(route));
    assert.ok(llms.includes(`(${origin}${route}): ${description}`), `llms.txt: ${route}`);
  }
  for (const source of [llms, llmsFull]) {
    assert.equal(decode(source), source, "a web code such as &amp; was left in the text");
    assert.match(source, /not a replacement for medical advice, diagnosis or treatment/);
    assert.ok(source.includes(nccih));
  }
});

// ---------- Privacy, the map link and the error page ----------

// The owner, 22 December 2026: "Sincerity cupping clinic is trading name of sincerity ruqyah centre".
test("every page says who runs the clinic, and always the same", () => {
  const {company, centre, name} = data("business");
  assert.deepEqual([company.legalName, company.number, centre.name], ["Sincerity Ruqyah Ltd", "14557083", "Sincerity Ruqyah Centre"]);
  const line = `${name} is a trading name of ${centre.name}, run by ${company.legalName}, registered in ${company.registeredIn}, company number ${company.number}. Registered office: ${company.registeredOffice}`;
  for (const {file, source} of everyPage()) {
    assert.ok(visibleText(source).includes(line), `${file}: the company line`);
    assert.doesNotMatch(source, /axonis|16436487/i, `${file}: a company that does not run the clinic`);
  }
  for (const file of ["llms.txt", "llms-full.txt"]) {
    assert.match(read(file), /Part of: Sincerity Ruqyah Centre/, file);
    assert.doesNotMatch(read(file), /axonis|16436487/i, file);
  }
  const clinic = JSON.parse(read("index.html").match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"].find((node) => node["@id"] === clinicId);
  assert.equal(clinic.legalName, company.legalName);
  assert.deepEqual([clinic.parentOrganization.name, clinic.parentOrganization.url], [centre.name, centre.url]);
});

test("privacy notice identifies the UK controller and required processing details", () => {
  const privacy = read("privacy/index.html");
  const text = visibleText(privacy);

  const {company, centre, name} = data("business");
  assert.ok(text.includes(`The controller is ${company.legalName}, company number ${company.number}`), "who is responsible");
  assert.ok(text.includes(`It runs ${centre.name}. ${name} is a trading name of the centre.`), "how the clinic, the centre and the company belong together");
  assert.match(text, /22 December 2026/);
  assert.match(text, /contact and booking information/i);
  assert.match(text, /safety and consultation information/i);
  assert.match(text, /technical logs/i);
  assert.match(text, /contract|steps at your request/i);
  assert.match(text, /legitimate interests/i);
  assert.match(text, /legal obligation/i);
  assert.match(text, /special category/i);
  assert.match(text, /Article 9/i);
  assert.match(text, /Fresha/i);
  assert.match(text, /hosting/i);
  assert.match(text, /email|telephone|WhatsApp/i);
  assert.match(text, /retention/i);
  assert.match(text, /security/i);
  assert.match(text, /outside the UK|international transfer/i);
  for (const right of ["access", "rectification", "erasure", "restriction", "object", "portability", "withdraw consent"]) {
    assert.match(text, new RegExp(right, "i"));
  }
  assert.match(
    privacy,
    /href="https:\/\/ico\.org\.uk\/for-the-public\/how-to-make-a-data-protection-complaint\/"/i,
  );
  assert.match(text, /sincerityruqyah@gmail\.com/);
  assert.match(text, /330 Streatham High Rd/);
  assert.match(text, /07552 540000/);
  assert.doesNotMatch(text, /never share|100% secure|guarantee/i);
  assert.doesNotMatch(text, /retain(?:ed)? for (?:\d+|one|two|three|four|five|six|seven|eight|nine|ten) (?:days|months|years)/i);
});

test("privacy notice documents the clinic's actual data flows and retention end criteria", () => {
  const privacy = read("privacy/index.html");
  const text = visibleText(privacy);
  const flowTable = privacy.match(/<table\b[^>]*id="privacy-flow"[^>]*>[\s\S]*?<\/table>/i)?.[0];
  assert.ok(flowTable, "missing actual-flow table");
  const rows = [...flowTable.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((match) => visibleText(match[1]));
  const row = (label) => rows.find((item) => item.toLowerCase().includes(label.toLowerCase())) ?? "";

  assert.match(row("Email enquiries"), /mailto|Gmail/i);
  assert.match(row("Email enquiries"), /Article 6\(1\)\(b\)/i);
  assert.match(row("Phone enquiries"), /answer an enquiry|appointment administration/i);
  assert.match(row("Phone enquiries"), /telecom|telephone provider/i);
  assert.match(row("Phone enquiries"), /Article 6\(1\)\(b\)/i);
  assert.match(row("Fresha bookings"), /appointment administration/i);
  assert.match(row("Fresha bookings"), /Article 6\(1\)\(b\)/i);
  // Bookings are copied into our own system and used for planning. The notice must say so.
  assert.match(row("Fresha bookings"), /our Fresha account, under the name Sincerity Ruqyah Centre\. We also keep a copy in our own booking system and office records/);
  assert.match(row("Fresha bookings"), /planning and reports, Article 6\(1\)\(f\)/);
  // Emails and texts go to past clients who said yes on Fresha.
  assert.match(row("Offers and news"), /If you have said yes to marketing on Fresha, we may email or text you about the clinic, as Sincerity Cupping Clinic or Sincerity Ruqyah Centre\./);
  assert.match(row("Offers and news"), /Brevo sends these messages for us\. To stop them, press unsubscribe in any email, or call or message us\./);
  assert.match(row("Offers and news"), /Article 6\(1\)\(a\): consent\. You can withdraw it at any time\./);
  assert.match(row("Financial records"), /Article 6\(1\)\(c\)/i);
  assert.doesNotMatch(row("Financial records"), /complaint|claim|Article 6\(1\)\(f\)/i);
  const complaintRow = row("Complaints");
  const legalClaimRow = row("Legal claims");
  assert.notEqual(complaintRow, legalClaimRow, "complaints and legal claims need separate processing rows");
  assert.match(complaintRow, /Article 6\(1\)\(f\)/i);
  assert.match(complaintRow, /separate valid Article 9 condition/i);
  assert.doesNotMatch(complaintRow, /Article 9\(2\)\(f\)/i);
  assert.match(legalClaimRow, /Article 6\(1\)\(f\)/i);
  assert.match(legalClaimRow, /Article 9\(2\)\(f\)/i);
  assert.match(legalClaimRow, /actual or prospective|legal advice|legal rights/i);
  assert.match(row("Cloudflare security logs"), /Article 6\(1\)\(f\)/i);
  assert.match(row("Consultation safety information"), /contract steps|contract performance/i);
  assert.match(row("Consultation safety information"), /Article 9\(2\)\(a\).*explicit consent/i);
  assert.match(text, /consultation consent does not cover complaint handling/i);
  assert.match(text, /Article 6\(1\)\(f\).*Article 9\(2\)\(f\).*(?:legal claim|legal advice|legal rights)/i);

  assert.match(text, /contact details, chosen service and appointment time are needed to arrange/i);
  assert.match(text, /Offers and news are optional\. Saying no to them does not change your booking\./);
  assert.match(text, /do not send detailed health information (?:by|through) (?:email,? WhatsApp (?:or|and) Fresha|Fresha,? email (?:or|and) WhatsApp)/i);
  assert.match(text, /provide necessary health information privately during the consultation|approved private channel/i);
  assert.match(text, /declining necessary in-person safety questions may mean the clinic cannot proceed/i);
  assert.match(text, /telephone or telecom provider/i);

  for (const criterion of [
    /enquiry is answered and any requested follow-up is complete/i,
    /booking stays in the Fresha account and in our own copy after your visit, so that we can see your past appointments/i,
    /We keep it until you ask us to delete it, or until we no longer need it for that/i,
    /until you unsubscribe or tell us to stop\. We then keep your email address or number on a stop list/i,
    /appointment and any directly related safety follow-up are complete/i,
    /statutory financial-record period has ended/i,
    /complaint response and any agreed follow-up are complete/i,
    /legal advice, proceedings or legal rights no longer require the record/i,
    /security event is closed and the log is no longer needed/i,
    /clinic-created call note follows the enquiry criterion/i,
  ]) assert.match(text, criterion);

  for (const href of [
    "https://terms.fresha.com/privacy-policy",
    "https://www.brevo.com/legal/privacypolicy/",
    "https://policies.google.com/privacy?hl=en-GB",
    "https://policies.google.com/privacy/frameworks?hl=en-GB",
    "https://www.whatsapp.com/legal/privacy-policy-uk",
    "https://www.cloudflare.com/policies/privacy/",
    "https://www.cloudflare.com/en-gb/cloudflare-customer-dpa/",
  ]) assert.match(privacy, new RegExp(`href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));

  assert.match(text, /processing outside the UK may occur under each provider's official (?:notice|terms)/i);
  assert.match(text, /only where a valid UK transfer mechanism applies/i);
  assert.match(text, /ask (?:the clinic|us) for (?:the )?relevant safeguard details or a copy/i);
  assert.doesNotMatch(text, /we (?:checked|verified) (?:the )?(?:account|DPA|contract)|our DPA with/i);
});

test("internal privacy verification note records what still needs operational confirmation", () => {
  const note = read("docs/privacy-provider-verification.md");

  assert.match(note, /account-specific (?:contracts|DPAs).*not (?:inspected|verified)/i);
  assert.match(note, /Fresha.*Cloudflare.*Google.*WhatsApp/is);
  assert.match(note, /telecom provider.*not (?:identified|verified)/i);
  assert.match(note, /before making stronger controller-processor or transfer-mechanism claims/i);
  assert.doesNotMatch(note, /release blocker|blocks? (?:launch|publication)/i);
});

test("contact loads Google Maps only after an explicit directions click", () => {
  const contact = read("contact/index.html");
  const privacy = visibleText(read("privacy/index.html"));

  assert.doesNotMatch(contact, /<iframe\b/i);
  assert.doesNotMatch(contact, /maps\.google\.com\/maps[^"']*output=embed/i);
  assert.match(
    contact,
    /<a\b[^>]*href="https:\/\/www\.google\.com\/maps\?[^"#]+"[^>]*>Open directions in Google Maps<\/a>/i,
  );
  assert.match(privacy, /Google Maps receives (?:the request|technical information) only when you choose (?:the|a) directions link/i);
});

test("404 recovery assets and links resolve from a nested missing route", async (t) => {
  const notFound = read("404.html");
  const server = http.createServer((_request, response) => {
    response.writeHead(404, {"content-type": "text/html; charset=utf-8"});
    response.end(notFound);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());

  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/nested/missing/page`);
  const source = await response.text();
  assert.equal(response.status, 404);

  const localTargets = [...source.matchAll(/\b(?:href|src)="([^"]+)"/gi)]
    .map((match) => match[1])
    .filter((target) => !/^(?:https?:|tel:|mailto:|#)/i.test(target));

  assert.ok(localTargets.length > 0, "missing local 404 recovery targets");
  for (const target of localTargets) {
    assert.match(target, /^\//, `nested-route-relative target: ${target}`);
    const resolved = new URL(target, response.url);
    assert.equal(resolved.origin, new URL(response.url).origin);
    assert.doesNotMatch(resolved.pathname, /^\/nested\/missing\//);
  }

  for (const expected of [
    `/assets/css/style.css?v=${createHash("sha256").update(fs.readFileSync(path.join(root, "assets/css/style.css"))).digest("hex").slice(0, 12)}`,
    "/assets/img/mark.svg",
    `/assets/js/site.js?v=${createHash("sha256").update(fs.readFileSync(path.join(root, "assets/js/site.js"))).digest("hex").slice(0, 12)}`,
    "/services/",
    "/contact/",
    "/#book",
  ]) {
    assert.ok(localTargets.includes(expected), `missing root recovery target: ${expected}`);
  }
});
