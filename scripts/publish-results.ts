// Publish the last test run (story-report/) to docs/, the GitHub Pages site
// served from main: copies it to docs/runs/<date>/ and regenerates the
// overview of all published runs in docs/README.md. Commit docs/ afterwards.
//
// Usage: npm run publish-results

import {
  cpSync,
  existsSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import type { RunSummary } from "../tests/support/story-reporter.ts";

const SOURCE = "story-report";
const SITE = "docs";
const RUNS = join(SITE, "runs");

function readSummary(folder: string): RunSummary {
  return JSON.parse(
    readFileSync(join(folder, "run.json"), "utf8"),
  ) as RunSummary;
}

if (!existsSync(join(SOURCE, "run.json"))) {
  console.error(`No ${SOURCE}/run.json: run the tests first.`);
  process.exit(1);
}

const summary = readSummary(SOURCE);
// e.g. 2026-12-02T20-30-12Z: sortable and valid in URLs
const id = summary.date.replace(/:/g, "-").replace(/\.\d+Z$/, "Z");
const target = join(RUNS, id);
if (existsSync(target)) {
  console.error(`${target} is already published.`);
  process.exit(1);
}
cpSync(SOURCE, target, { recursive: true });

const runs = readdirSync(RUNS)
  .filter((name) => existsSync(join(RUNS, name, "run.json")))
  .sort()
  .reverse()
  .map((name) => ({ name, summary: readSummary(join(RUNS, name)) }));

// Runs published before the HTML step viewer existed only have README.md
const runLink = (run: (typeof runs)[number]) =>
  `[${run.summary.date.replace("T", " ").slice(0, 16)} UTC](runs/${run.name}/${
    existsSync(join(RUNS, run.name, "index.html")) ? "index.html" : "README.md"
  })`;

const lines = [
  "# Calendar client acceptance test results",
  "",
  "Each run shows every test as a story: its steps with screenshots, and for failures the error.",
  "",
  `Latest run: ${runLink(runs[0])}`,
  "",
  "| Run | Tested | ✅ Passed | ❌ Failed | ⏭️ Not automated |",
  "| --- | --- | --- | --- | --- |",
  ...runs.map(
    (run) =>
      `| ${runLink(run)} | ${Object.entries(run.summary.systems)
        .map(([name, value]) => `${name}: ${value}`)
        .join(
          "<br>",
        )} | ${run.summary.passed} | ${run.summary.failed} | ${run.summary.notAutomated} |`,
  ),
  "",
];
writeFileSync(join(SITE, "README.md"), lines.join("\n"));

console.log(`Published ${target}; ${runs.length} run(s) in ${SITE}/README.md`);
console.log(`Commit with: git add ${SITE} && git commit`);
