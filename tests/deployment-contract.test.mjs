import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {fileFor, pageFiles, read, root, routes} from "./helpers.mjs";

const pinnedActions = new Map([
  ["actions/checkout", "11d5960a326750d5838078e36cf38b85af677262"],
  ["actions/setup-node", "49933ea5288caeca8642d1e84afbd3f7d6820020"],
  ["cloudflare/wrangler-action", "9acf94ace14e7dc412b076f2c5c20b8ce93c79cd"],
]);

function workflowTriggerBlock(workflow) {
  const match = workflow.match(/^on:\n([\s\S]*?)\npermissions:/m);
  assert.ok(match, "workflow must declare triggers before permissions");
  return match[1].trim();
}

function headerRuleBody(headers, pattern) {
  const block = headers.trim().split(/\n(?=\/)/)
    .find((candidate) => candidate.split("\n", 1)[0] === pattern);
  assert.ok(block, `missing header rule: ${pattern}`);
  return block.slice(block.indexOf("\n") + 1);
}

function workflowStep(workflow, name) {
  const lines = workflow.split("\n");
  const start = lines.findIndex((line) => line.trim() === `- name: ${name}`);
  assert.notEqual(start, -1, `missing workflow step: ${name}`);
  let end = start + 1;
  while (end < lines.length && !/^\s{6}- name: /.test(lines[end])) end += 1;
  return lines.slice(start, end).join("\n");
}

function assertMandatoryRunStep(workflow, name, command) {
  const step = workflowStep(workflow, name);
  const run = step.match(/^\s+run:\s*(.+?)\s*$/m)?.[1];
  assert.equal(run, command, `${name} must execute the exact required command`);
  assert.doesNotMatch(step, /^\s+(?:if|continue-on-error):/m, `${name} must not be bypassable`);
}

function assertPinnedActions(workflow, expectedNames) {
  const uses = [...workflow.matchAll(/^\s+uses:\s*([^\s#]+).*$/gm)].map((match) => match[1]);
  assert.equal(uses.length, expectedNames.length, "unexpected workflow action count");

  for (const name of expectedNames) {
    const sha = pinnedActions.get(name);
    assert.ok(sha, `test is missing a trusted SHA for ${name}`);
    assert.ok(uses.includes(`${name}@${sha}`), `${name} must be pinned to ${sha}`);
  }
  for (const use of uses) assert.match(use, /@[0-9a-f]{40}$/, `action is not pinned to a full commit SHA: ${use}`);
}

function redirectRules(source) {
  return source.split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split(/\s+/));
}

test("production workflow validates and deploys only the allowlisted dist build", () => {
  const workflow = read(".github/workflows/deploy.yml");
  const commands = [...workflow.matchAll(/\bpages deploy\s+([^\s]+)/g)];
  const testIndex = workflow.indexOf("- name: Test committed site");
  const buildIndex = workflow.indexOf("- name: Build allowlisted public site");
  const checkIndex = workflow.indexOf("- name: Validate built site");
  const deployIndex = workflow.indexOf("command: pages deploy dist ");

  assert.equal(workflowTriggerBlock(workflow), "push:\n    branches: [main]");
  assertPinnedActions(workflow, ["actions/checkout", "actions/setup-node", "cloudflare/wrangler-action"]);
  assertMandatoryRunStep(workflow, "Test committed site", "npm test");
  assertMandatoryRunStep(workflow, "Build allowlisted public site", "npm run build");
  assertMandatoryRunStep(workflow, "Validate built site", "npm run check:dist");
  assertMandatoryRunStep(workflow, "Confirm build did not edit tracked files", "git diff --exit-code");
  assert.doesNotMatch(workflow, /^\s+(?:if|continue-on-error):/m, "production workflow must not contain bypass controls");
  assert.doesNotMatch(workflow, /^\s+deployments:\s*write\s*$/m, "Cloudflare direct deploy does not need GitHub deployment writes");
  assert.equal(commands.length, 1, "production workflow must contain exactly one deploy command");
  assert.equal(commands[0][1], "dist", "production upload boundary must be exactly dist");
  assert.ok(testIndex >= 0 && testIndex < buildIndex, "tests must run before build");
  assert.ok(buildIndex < checkIndex, "build must run before dist validation");
  assert.ok(checkIndex < deployIndex, "dist validation must run before deployment");
  assert.match(workflow, /command: pages deploy dist --project-name=sinceritycupping --branch=main/);
  assert.match(workflow, /group:\s*sinceritycupping-production/);
  assert.match(workflow, /cancel-in-progress:\s*false/);
  const deployStep = workflowStep(workflow, "Deploy to Cloudflare Pages");
  assert.doesNotMatch(deployStep, /^\s+(?:if|continue-on-error):/m, "deploy step must not be bypassable");
});

test("article workflow remains manual validation only", () => {
  const workflow = read(".github/workflows/seo-articles.yml");

  assert.equal(workflowTriggerBlock(workflow), "workflow_dispatch:");
  assertPinnedActions(workflow, ["actions/checkout", "actions/setup-node"]);
  assertMandatoryRunStep(workflow, "Test committed content", "npm test");
  assertMandatoryRunStep(workflow, "Build allowlisted public site", "npm run build");
  assertMandatoryRunStep(workflow, "Validate built site", "npm run check:dist");
  assertMandatoryRunStep(workflow, "Confirm validation did not edit tracked files", "git diff --exit-code");
  assert.doesNotMatch(workflow, /^\s+(?:if|continue-on-error):/m, "validation workflow must not contain bypass controls");
  assert.doesNotMatch(workflow, /generate-articles|write-article|wrangler-action|pages deploy/i);
  assert.match(workflow, /npm test/);
  assert.match(workflow, /npm run build/);
  assert.match(workflow, /npm run check:dist/);
  assert.match(workflow, /group:\s*sinceritycupping-production/);
  assert.match(workflow, /cancel-in-progress:\s*false/);
});

test("retired source and configuration paths are intercepted before stale assets can be served", () => {
  const rules = redirectRules(read("_redirects"));
  const safeMissingTarget = "/__not-found__";
  const guardedSources = [
    "/package.json",
    "/package-lock.json",
    "/payload.json",
    "/CNAME",
    "/README.md",
    "/AGENTS.md",
    "/CLAUDE.md",
    "/GEMINI.md",
    "/.env",
    "/.gitignore",
    "/data/*",
    "/dist/*",
    "/docs/*",
    "/scripts/*",
    "/site/*",
    "/tests/*",
    "/preview/*",
    "/.git/*",
    "/.github/*",
    "/.wrangler/*",
    "/assets/css/styles.css",
  ];

  for (const source of guardedSources) {
    const matches = rules.filter((rule) => rule[0] === source);
    assert.deepEqual(matches, [[source, safeMissingTarget, "302"]], `missing safe edge redirect for ${source}`);
  }

  assert.equal(fs.existsSync(path.join(root, safeMissingTarget.slice(1))), false);
});

test("Cloudflare headers enforce security and safe cache policy", () => {
  const headers = read("_headers");

  for (const directive of [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ]) {
    assert.ok(headers.includes(directive), `missing CSP directive: ${directive}`);
  }

  assert.match(headers, /Content-Security-Policy:/);
  assert.match(headers, /Strict-Transport-Security: max-age=63072000; includeSubDomains; preload/);
  assert.match(headers, /X-Content-Type-Options: nosniff/);
  assert.match(headers, /Referrer-Policy: strict-origin-when-cross-origin/);
  assert.match(headers, /Permissions-Policy: camera=\(\), microphone=\(\), geolocation=\(\)/);
  assert.match(headers, /Cache-Control: public, max-age=0, must-revalidate/);
  const universalBlock = headerRuleBody(headers, "/*");
  const assetBlock = headerRuleBody(headers, "/assets/*");
  assert.doesNotMatch(universalBlock, /Cache-Control:/, "universal security rule must not duplicate cache policy");
  assert.match(assetBlock, /Cache-Control: public, max-age=604800, stale-while-revalidate=86400/);
  assert.equal((assetBlock.match(/Cache-Control:/g) || []).length, 1);
  assert.doesNotMatch(headers, /immutable/);
});

// What Cloudflare makes of _headers for one address: rules work from top to bottom, "! Name" takes away what came before it, and a second value is joined to the first.
function served(headers, address) {
  const got = new Map();
  let on = false;
  for (const line of headers.split("\n")) {
    const text = line.trim();
    if (!text || text.startsWith("#")) continue;
    if (!/^\s/.test(line)) { on = text.endsWith("*") ? address.startsWith(text.slice(0, -1)) : address === text; continue; }
    if (!on) continue;
    if (text.startsWith("! ")) { got.delete(text.slice(2).toLowerCase()); continue; }
    const name = text.slice(0, text.indexOf(":")).toLowerCase(), value = text.slice(text.indexOf(":") + 1).trim();
    got.set(name, got.has(name) ? `${got.get(name)}, ${value}` : value);
  }
  return got;
}

test("an old style or script file under a new address is asked for again after five minutes, not after seven days", () => {
  const headers = read("_headers"), life = (address) => served(headers, address).get("cache-control");
  for (const folder of ["css", "js"]) for (const name of fs.readdirSync(path.join(root, "assets", folder))) {
    assert.equal(life(`/assets/${folder}/${name}`), "public, max-age=300, stale-while-revalidate=86400", name);
  }
  for (const folder of ["img", "fonts"]) assert.equal(life(`/assets/${folder}/any`), "public, max-age=604800, stale-while-revalidate=86400", folder);
  for (const file of pageFiles) assert.equal(life(`/${file.replace(/index\.html$/, "")}`), "public, max-age=0, must-revalidate", file);
  assert.ok(served(headers, "/assets/css/style.css").get("content-security-policy"), "the safety rules still hold for these files");
});

test("CSP allows each intentional inline executable script by exact hash", () => {
  const headers = read("_headers");
  for (const file of pageFiles) {
    let executableScriptCount = 0;
    const html = read(file);
    for (const match of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
      const [, attributes, source] = match;
      if (/\bsrc\s*=/.test(attributes) || /application\/ld\+json/.test(attributes)) continue;
      executableScriptCount += 1;
      const hash = crypto.createHash("sha256").update(source).digest("base64");
      assert.ok(
        headers.includes(`'sha256-${hash}'`),
        `CSP does not allow inline script in ${file}`,
      );
    }
    // One on every page ("js"), and on the home page one more, for whoever comes back to the film.
    assert.equal(executableScriptCount, file === "index.html" ? 2 : 1, file);
  }
  assert.equal(pageFiles.length, 17);
  assert.equal(headers.match(/'sha256-/g).length, 2, "no permission is left over for a script that is gone");
});

// Every address the old site had, so that no saved link or Google result ends on an error page.
const oldAddresses = {
  "/": ["/home-2/", "/areas/streatham/"],
  "/services/": ["/service/", "/articles/hijama-cost-london/"],
  "/about/": ["/articles/wet-cupping-men-women-south-london/"],
  "/first-visit/": ["what-happens-during-wet-cupping", "first-hijama-appointment-streatham", "what-to-wear-hijama", "can-i-drive-after-hijama"].map((slug) => `/articles/${slug}/`),
  "/aftercare/": ["/articles/what-to-do-after-hijama/", "/articles/hijama-aftercare-london/"],
  "/sunnah-days/": ["/articles/sunnah-days-for-hijama/"],
  "/is-hijama-safe/": ["/articles/who-should-not-have-hijama/", "/articles/clean-hijama-clinic-south-london/", "/articles/insured-hijama-clinic-streatham/"],
  "/what-is-hijama/": ["/articles/hijama-vs-dry-cupping/", "/articles/hijama-vs-massage/", "/articles/dry-cupping-vs-wet-cupping-south-london/"],
  "/womens-hijama/": ["/articles/female-hijama-therapist-south-london/", "/articles/women-only-hijama-south-london/"],
  "/mens-hijama/": ["/articles/male-hijama-therapist-south-london/", "/articles/mens-hijama-south-london/"],
  "/areas/": [
    ...["cupping-dulwich", "cupping-therapy-clapham", "hijama-brixton", "hijama-crystal-palace", "hijama-norbury", "hijama-west-norwood", "wet-cupping-balham", "wet-cupping-herne-hill", "wet-cupping-tooting", "wet-cupping-tulse-hill"].map((slug) => `/articles/${slug}/`),
    ...["balham", "brixton", "clapham", "colliers-wood", "crystal-palace", "dulwich", "herne-hill", "mitcham", "norbury", "streatham-common", "streatham-hill", "tooting", "tulse-hill", "west-norwood"].map((slug) => `/areas/${slug}/`),
  ],
  "/blog/": ["/articles/"],
};

test("every old address arrives at its new page in one step, with or without the last slash", () => {
  const rules = redirectRules(read("_redirects"));
  const matches = (source, address) => (source.endsWith("/*") ? address.startsWith(source.slice(0, -1)) : source === address);
  const old = Object.values(oldAddresses).flat();
  assert.equal(old.length, 47);
  assert.equal(new Set(old).size, 47);

  for (const [target, addresses] of Object.entries(oldAddresses)) {
    for (const address of addresses.flatMap((item) => [item, item.slice(0, -1)])) {
      const first = rules.find(([source]) => matches(source, address));
      assert.deepEqual(first?.slice(1), [target, "301"], `${address} should go to ${target}`);
      assert.equal(rules.some(([source]) => matches(source, target)), false, `${target} is redirected again`);
    }
  }
  for (const route of routes) assert.equal(rules.some(([source]) => matches(source, route)), false, `a redirect hides the live page ${route}`);
});

// Cloudflare counts every line after the first line with a * as a pattern, and drops everything past 100 of those without a word.
test("fixed redirects come before patterns, so Cloudflare reads every one of them", () => {
  const rules = redirectRules(read("_redirects"));
  const first = rules.findIndex(([source]) => /[*:]/.test(source.replace(/^https:\/\//, "")));
  assert.ok(first > 90, "a pattern stands above the fixed addresses");
  assert.ok(rules.length - first <= 100, `${rules.length - first} lines from the first pattern on; Cloudflare reads 100`);
  for (const [source] of rules.slice(first)) assert.match(source, /\*$/, `${source} stands below the patterns`);
  assert.equal(new Set(rules.map(([source]) => source)).size, rules.length, "an address is redirected twice");
});

test("every page is checked for changes on each visit, and the calendar is served as a calendar", () => {
  const headers = read("_headers");
  for (const route of [...routes.filter((item) => !item.startsWith("/articles/")), "/articles/*", "/404.html"]) {
    assert.match(headerRuleBody(headers, route), /Cache-Control: public, max-age=0, must-revalidate/, `${route} could go stale`);
    if (route.endsWith("/")) assert.ok(fs.existsSync(path.join(root, fileFor(route))));
  }
  assert.match(headerRuleBody(headers, "/sunnah-days.ics"), /Content-Type: text\/calendar; charset=utf-8/);
  assert.equal(headers.split("\n").filter((line) => /^(?:\/|https:)/.test(line)).length, new Set(headers.split("\n").filter((line) => /^(?:\/|https:)/.test(line))).size, "a header rule is written twice");
});

test("the preview workflow runs the same checks and can only ever reach the preview address", () => {
  const workflow = read(".github/workflows/preview.yml");
  assert.equal(workflowTriggerBlock(workflow), "push:\n    branches: [redesign]");
  assertPinnedActions(workflow, ["actions/checkout", "actions/setup-node", "cloudflare/wrangler-action"]);
  assertMandatoryRunStep(workflow, "Test committed site", "npm test");
  assertMandatoryRunStep(workflow, "Build allowlisted public site", "npm run build");
  assertMandatoryRunStep(workflow, "Validate built site", "npm run check:dist");
  assert.deepEqual([...workflow.matchAll(/--branch=(\S+)/g)].map((match) => match[1]), ["redesign"]);
});
