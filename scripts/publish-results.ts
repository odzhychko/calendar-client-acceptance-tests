// Publish the last test run (story-report/) to docs/, the GitHub Pages site
// served from main: copies it to docs/runs/<date>/, links its index page back
// to the overview, and regenerates the overview of all published runs
// (docs/index.html, and docs/README.md for reading on GitHub). Commit docs/
// afterwards.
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
import {
  describeSystem,
  renderCounts,
  renderOverviewPage,
  renderRunPage,
  runName,
} from "../tests/support/story-html.ts";
import type { RunSummary } from "../tests/support/story-reporter.ts";

const SOURCE = "story-report";
const SITE = "docs";
const RUNS = join(SITE, "runs");
const REPOSITORY =
  "https://github.com/odzhychko/calendar-client-acceptance-tests";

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
// The same page as in story-report/, with a link back to the overview
writeFileSync(
  join(target, "index.html"),
  renderRunPage(summary, { overview: "../../index.html" }),
);

const runs = readdirSync(RUNS)
  .filter((name) => existsSync(join(RUNS, name, "run.json")))
  .sort()
  .reverse()
  .map((name) => ({
    href: `runs/${name}/index.html`,
    summary: readSummary(join(RUNS, name)),
  }));

writeFileSync(
  join(SITE, "index.html"),
  renderOverviewPage(runs, { repository: REPOSITORY }),
);

const runLink = (run: (typeof runs)[number]) =>
  `[${runName(run.summary).replace(/^Run /, "")}](${run.href})`;
writeFileSync(
  join(SITE, "README.md"),
  [
    "# Calendar client acceptance tests",
    "",
    "Each run shows every test as a story: its steps with screenshots, and for a failure the error.",
    "",
    `Latest run: ${runLink(runs[0])}`,
    "",
    "| Run | Tested | Results |",
    "| --- | --- | --- |",
    ...runs.map(
      (run) =>
        `| ${runLink(run)} | ${run.summary.systems
          .map((system) => `${system.name}: ${describeSystem(system)}`)
          .join("<br>")} | ${renderCounts(run.summary)} |`,
    ),
    "",
  ].join("\n"),
);
// Old links to the list of runs
writeFileSync(
  join(RUNS, "index.html"),
  '<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=../index.html"><a href="../index.html">All runs</a>\n',
);
// Serve the files as they are, without Jekyll
writeFileSync(join(SITE, ".nojekyll"), "");

console.log(`Published ${target}; ${runs.length} run(s) in ${SITE}/index.html`);
console.log(`Commit with: git add ${SITE} && git commit`);
