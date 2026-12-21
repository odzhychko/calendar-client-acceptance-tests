// HTML pages of the story report (see story-reporter.ts): one step viewer per
// story, with links to the previous and next story, an index of the run, and
// (for publishing, see scripts/publish-results.ts) an overview of all runs.
// The pages are self-contained (inline CSS and JS) so they work from file://
// and on GitHub Pages.

import { BUG_ANNOTATIONS } from "./known-bug.ts";
import { INTROS, isBugGroup } from "./story-groups.ts";
import type { RunSummary, SystemUnderTest } from "./story-reporter.ts";

/** A story as the story reporter collected it; paths are relative to the story's folder */
export interface StoryPage {
  title: string;
  /** Block, group and subgroup of the run page, e.g. ["PR testing checklist", "01 Non-recurring events"] */
  crumbs: string[];
  status: string;
  /** e.g. "5.6s" */
  duration: string;
  /** e.g. "tests/…/01-non-recurring-events.spec.ts:8" */
  location: string;
  retry: number;
  /** The known bug the test fails because of */
  bug?: { label: string; summary: string };
  steps: StoryStep[];
  failure?: {
    step?: string;
    errors: string[];
    screenshot?: string;
    /** Command that opens the trace */
    trace?: string;
  };
}

/** A DSL call or a check made during a test, e.g. 'Open "Team sync" on Wed Dec 23' */
export interface StoryAction {
  title: string;
  /** An assertion ("Expect …") rather than something the user does */
  check: boolean;
  failed: boolean;
  /** The spec's comment that introduces this action */
  note?: string;
}

/**
 * A part of a test's story: a story step, with its screenshot, or the actions
 * between story steps (setup before the first, checks after the last), which
 * have neither a number nor a screenshot.
 */
export interface StoryStep {
  title: string;
  /** Of a story step: its number, 1-based */
  number?: number;
  image?: string;
  actions: StoryAction[];
  failed: boolean;
  /** The spec's comment that introduces this part */
  note?: string;
}

/** An action as a line of text, e.g. "✓ Expect the grid to show …" */
export function actionText(action: StoryAction): string {
  return `${action.failed ? "✕ " : action.check ? "✓ " : ""}${action.title}`;
}

export interface StoryLink {
  title: string;
  href: string;
}

export interface StoryNav {
  /** The run's index page */
  index: string;
  /** e.g. "Run 2026-12-02 21:00 UTC" */
  run: string;
  position: number;
  total: number;
  prev?: StoryLink;
  next?: StoryLink;
}

/** e.g. "Run 2026-12-02 21:00 UTC" */
export function runName(summary: RunSummary): string {
  return `Run ${summary.date.replace("T", " ").slice(0, 16)} UTC`;
}

/** e.g. "feat/edit-scope-before-editing at fa98bc6ddb62" */
export function describeSystem(system: SystemUnderTest): string {
  return system.commit
    ? `${system.ref} at ${system.commit.slice(0, 12)}`
    : system.ref;
}

/** One line summary of a run, e.g. "✅ 6 passed · ❌ 0 failed · ⏭️ 32 not automated yet" */
export function renderCounts(summary: RunSummary): string {
  return (
    `✅ ${summary.passed} passed · ❌ ${summary.failed} failed` +
    (summary.notAutomated
      ? ` · ⏭️ ${summary.notAutomated} not automated yet`
      : "")
  );
}

const escapes: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const esc = (text: string) => text.replace(/[&<>"']/g, (c) => escapes[c]);

const statusIcon = (status: string) =>
  ({ passed: "✓", notAutomated: "○", skipped: "○" })[status] ?? "✕";

/** passed, failed (also timed out, interrupted) or notAutomated */
const statusClass = (status: string) =>
  ["passed", "notAutomated", "skipped"].includes(status)
    ? status === "skipped"
      ? "notAutomated"
      : status
    : "failed";

function page(title: string, css: string, body: string, script = ""): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>${BASE_CSS}${css}</style>
</head>
<body>
${body}
<script>${script}</script>
</body>
</html>
`;
}

/** "01-01 Create … — it appears …" -> number, action, expected outcome */
function splitTitle(title: string) {
  const match = /^(\d[\d-]*) (.*)$/.exec(title);
  const [num, rest] = match ? [match[1], match[2]] : ["", title];
  const [action, ...outcome] = rest.split(" — ");
  return { num, action, outcome: outcome.join(" — ") };
}

/** A test title with its number and expected outcome set apart */
function titleHtml(title: string): string {
  const { num, action, outcome } = splitTitle(title);
  return (
    (num ? `<span class="num">${esc(num)}</span> ` : "") +
    esc(action) +
    (outcome ? ` <span class="out">— ${esc(outcome)}</span>` : "")
  );
}

function badge(status: string): string {
  const kind = statusClass(status);
  return `<span class="badge ${kind}">${statusIcon(status)} ${esc(status)}</span>`;
}

/** Counts of passed, failed and not automated tests, e.g. "✓ 4  ✕ 1" */
function pills(statuses: string[]): string {
  const count = (kind: string) =>
    statuses.filter((status) => statusClass(status) === kind).length;
  return [
    ["passed", "✓", "passed"],
    ["failed", "✕", "failed"],
    ["notAutomated", "○", "not automated yet"],
  ]
    .map(([kind, icon, label]) => [kind, icon, label, count(kind)] as const)
    .filter(([, , , n]) => n > 0)
    .map(
      ([kind, icon, label, n]) =>
        `<span class="pill ${kind}" title="${n} ${label}">${icon} ${n}</span>`,
    )
    .join("");
}

/** A link to a branch or tag, and one to the commit, of a system under test */
function systemHtml(system: SystemUnderTest): string {
  const link = (href: string | undefined, html: string) =>
    href ? `<a href="${esc(href)}">${html}</a>` : html;
  const repo = system.repository;
  return (
    link(repo && `${repo}/tree/${system.ref}`, esc(system.ref)) +
    (system.commit
      ? ` <span class="sep">at</span> ${link(
          repo && `${repo}/commit/${system.commit}`,
          `<code>${esc(system.commit.slice(0, 12))}</code>`,
        )}`
      : "")
  );
}

function systemsTable(systems: SystemUnderTest[]): string {
  return `<table class="systems">${systems
    .map(
      (system) =>
        `<tr><th>${esc(system.name)}</th><td>${systemHtml(system)}</td></tr>`,
    )
    .join("")}</table>`;
}

function navButton(link: StoryLink | undefined, rel: "prev" | "next"): string {
  const label = rel === "prev" ? "Previous story" : "Next story";
  const key = `<kbd>${rel === "prev" ? "←" : "→"}</kbd>`;
  const name = link
    ? esc(link.title)
    : rel === "prev"
      ? "This is the first story"
      : "This is the last story";
  const text = `<span class="txt"><span class="lbl">${label}</span><span class="name">${name}</span></span>`;
  const inner = rel === "prev" ? key + text : text + key;
  return link
    ? `<a class="navbtn" rel="${rel}" href="${esc(link.href)}" title="${esc(link.title)}">${inner}</a>`
    : `<span class="navbtn off">${inner}</span>`;
}

export function renderStoryPage(story: StoryPage, nav: StoryNav): string {
  const meta = [
    badge(story.status),
    esc(story.duration),
    `<code>${esc(story.location)}</code>`,
    ...(story.retry ? [`retry ${story.retry}`] : []),
  ].join(' <span class="sep">·</span> ');
  const crumbs = [
    `<a href="${esc(nav.index)}">${esc(nav.run)}</a>`,
    ...story.crumbs.map((crumb) => `<span class="muted">${esc(crumb)}</span>`),
  ].join('<span class="sep">›</span>');

  const header = `<header>
<div class="t">
<div class="crumbs">${crumbs}</div>
<h1>${titleHtml(story.title)}</h1>
<div class="meta">${meta}</div>
${story.bug ? `<div class="bugnote"><b>${esc(story.bug.label)}:</b> ${esc(story.bug.summary)}</div>` : ""}
</div>
<div>
<div class="nav"><span class="pos">${nav.position} / ${nav.total}</span>${navButton(nav.prev, "prev")}${navButton(nav.next, "next")}</div>
<div class="keys"><kbd>←</kbd><kbd>→</kbd> previous / next story <span class="sep">·</span> <kbd>↑</kbd><kbd>↓</kbd> previous / next step</div>
</div>
</header>`;

  const items: string[] = [];
  const stages: string[] = [];
  const image = (src: string | undefined, alt: string) =>
    src
      ? `<a href="${esc(src)}" target="_blank" title="Open the full-size screenshot"><img src="${esc(src)}" alt="${esc(alt)}" width="1440" height="900" loading="lazy"></a>`
      : "";

  const stories = story.steps.filter((step) => step.number).length;
  const actions = (step: StoryStep) =>
    step.actions.length
      ? `<ul class="acts">${step.actions
          .map(
            (action) =>
              (action.note ? `<li class="note">${esc(action.note)}</li>` : "") +
              `<li class="${action.failed ? "failed" : action.check ? "check" : "do"}">${esc(action.title)}</li>`,
          )
          .join("")}</ul>`
      : "";
  story.steps.forEach((step, i) => {
    const id = step.number ? `step-${step.number}` : `part-${i + 1}`;
    const kind = step.failed ? ' class="fail"' : "";
    const thumb = step.image
      ? `<img src="${esc(step.image)}" alt="" loading="lazy">`
      : `<span class="thumb${step.number ? "" : " text"}">${step.number ? "" : "no screenshot"}</span>`;
    items.push(
      `<li data-id="${id}"${kind}>${thumb}` +
        `<span>${step.note ? `<i class="note">${esc(step.note)}</i>` : ""}${step.number ? `<b>${step.number}.</b> ` : ""}${esc(step.title)}${actions(step)}</span></li>`,
    );
    stages.push(
      `<figure id="${id}"${kind} hidden>` +
        (step.note ? `<p class="note">${esc(step.note)}</p>` : "") +
        `<figcaption>${step.number ? `<b>${step.number} / ${stories}</b> ` : ""}${esc(step.title)}</figcaption>` +
        actions(step) +
        `<div class="pic">${image(step.image, step.title)}</div></figure>`,
    );
  });

  if (story.failure) {
    const { step, errors, screenshot, trace } = story.failure;
    const title = step ? `Failed: ${step}` : "Failed";
    items.push(
      `<li data-id="failure" class="fail">${screenshot ? `<img src="${esc(screenshot)}" alt="" loading="lazy">` : '<span class="thumb">✕</span>'}` +
        `<span><b>✕</b> ${esc(title)}</span></li>`,
    );
    stages.push(
      `<figure id="failure" class="fail" hidden><figcaption><b>✕</b> ${esc(title)}</figcaption>` +
        errors.map((error) => `<pre>${esc(error)}</pre>`).join("") +
        (trace
          ? `<p class="trace">Trace: <code>${esc(trace)}</code></p>`
          : "") +
        `<div class="pic">${image(screenshot, "Page at failure")}</div></figure>`,
    );
  }

  const viewer = items.length
    ? `<div class="viewer"><ol class="steps">${items.join("")}</ol><div class="stage">${stages.join("")}</div></div>`
    : '<p class="empty">This test has no story steps.</p>';

  return page(story.title, STORY_CSS, header + viewer, STORY_JS);
}

const anchor = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export interface RunPageOptions {
  /** Link to the overview of all runs, once published */
  overview?: string;
}

/** The index of a run: its tests grouped in blocks and groups, as story-groups.ts places them */
export function renderRunPage(
  summary: RunSummary,
  options: RunPageOptions = {},
): string {
  type Test = RunSummary["tests"][number];
  // block -> group -> tests, in the order of the summary
  const blocks = new Map<string, Map<string, Test[]>>();
  for (const test of summary.tests) {
    const groups = blocks.get(test.block) ?? new Map<string, Test[]>();
    blocks.set(test.block, groups);
    groups.set(test.group, [...(groups.get(test.group) ?? []), test]);
  }
  const statuses = (tests: Test[]) => tests.map((test) => test.status);

  const testItem = (test: Test) => {
    const kind = statusClass(test.status);
    const title = titleHtml(test.title);
    const note = test.bug
      ? `<div class="note">${
          // A bug group names the origin already
          isBugGroup(test.group)
            ? ""
            : `<b>${esc(BUG_ANNOTATIONS[test.bug.origin])}:</b> `
        }${esc(test.bug.summary)}</div>`
      : "";
    return (
      `<li class="${kind}"><span class="ic">${statusIcon(test.status)}</span><div>` +
      (test.page
        ? `<a href="${esc(test.page)}">${title}</a>`
        : `<span>${title}${kind === "notAutomated" ? " <i>(not automated yet)</i>" : ""}</span>`) +
      `${note}</div></li>`
    );
  };

  const sections: string[] = [];
  const toc: string[] = [];
  for (const [block, groups] of blocks) {
    const blockTests = [...groups.values()].flat();
    const groupHtml: string[] = [];
    const groupToc: string[] = [];
    for (const [group, tests] of groups) {
      const id = anchor(`${block} ${group}`);
      let subgroup: string | undefined;
      const items: string[] = [];
      for (const test of tests) {
        if (test.subgroup && test.subgroup !== subgroup) {
          if (subgroup !== undefined || items.length) items.push("</ul>");
          subgroup = test.subgroup;
          items.push(`<h4>${esc(subgroup)}</h4><ul class="tests">`);
        } else if (!items.length) {
          items.push('<ul class="tests">');
        }
        items.push(testItem(test));
      }
      items.push("</ul>");
      groupHtml.push(
        `<section class="group" id="${id}"><h3>${esc(group)}<span class="pills">${pills(statuses(tests))}</span></h3>` +
          (INTROS[group] ? `<p class="intro">${esc(INTROS[group])}</p>` : "") +
          items.join("") +
          "</section>",
      );
      groupToc.push(
        `<li><a href="#${id}">${esc(group)}</a><span class="pills">${pills(statuses(tests))}</span></li>`,
      );
    }
    const id = anchor(block);
    sections.push(
      `<section class="block" id="${id}"><h2>${esc(block)}<span class="pills">${pills(statuses(blockTests))}</span></h2>` +
        (INTROS[block] ? `<p class="intro">${esc(INTROS[block])}</p>` : "") +
        groupHtml.join("") +
        "</section>",
    );
    toc.push(
      `<li><a href="#${id}"><b>${esc(block)}</b></a><span class="pills">${pills(statuses(blockTests))}</span><ul>${groupToc.join("")}</ul></li>`,
    );
  }

  const first = summary.tests.find((test) => test.page);
  const firstFailure = summary.tests.find(
    (test) => test.page && statusClass(test.status) === "failed",
  );
  const actions = [
    first
      ? `<a class="btn primary" rel="next" href="${esc(first.page ?? "")}">Start with the first story <kbd>→</kbd></a>`
      : "",
    firstFailure
      ? `<a class="btn" href="${esc(firstFailure.page ?? "")}">First failure</a>`
      : "",
  ].join("");
  const run = runName(summary);

  return page(
    `Test stories — ${run}`,
    RUN_CSS,
    `<main>` +
      (options.overview
        ? `<nav class="top"><a href="${esc(options.overview)}">← All runs</a></nav>`
        : "") +
      `<h1>Test stories <span class="muted">${esc(run)}</span></h1>` +
      `<p class="lead">Every test as a story: its steps with screenshots, and for a failure the error. Open a story and use the arrow keys to go through the steps and stories.</p>` +
      systemsTable(summary.systems) +
      `<div class="totals"><span class="pills big">${pills(statuses(summary.tests))}</span>` +
      `<span class="muted">${summary.tests.length} tests</span></div>` +
      `<p class="actions">${actions}</p>` +
      `<nav class="toc"><ul>${toc.join("")}</ul></nav>` +
      sections.join("") +
      `</main>`,
    `document.addEventListener('keydown', ev => {
  const a = document.querySelector('a[rel=next]');
  if (ev.key === 'ArrowRight' && !ev.altKey && !ev.ctrlKey && !ev.metaKey && a) location.href = a.href;
});`,
  );
}

export interface PublishedRun {
  /** The run's index page, relative to the overview */
  href: string;
  summary: RunSummary;
}

/** Overview of all published runs, newest first */
export function renderOverviewPage(
  runs: PublishedRun[],
  options: { repository?: string } = {},
): string {
  const [latest] = runs;
  const results = (summary: RunSummary) =>
    `<span class="pills">${pills(summary.tests.map((test) => test.status))}</span>`;
  const systems = (summary: RunSummary) =>
    summary.systems
      .map(
        (system) =>
          `<div><span class="muted">${esc(system.name)}:</span> ${systemHtml(system)}</div>`,
      )
      .join("");
  const latestCard = latest
    ? `<h2>Latest run</h2><div class="card"><a class="date" href="${esc(latest.href)}">${esc(runName(latest.summary))}</a>` +
      `${systemsTable(latest.summary.systems)}<div class="totals">${results(latest.summary)}<span class="muted">${latest.summary.tests.length} tests</span></div>` +
      `<p class="actions"><a class="btn primary" href="${esc(latest.href)}">Open the latest run <kbd>→</kbd></a></p></div>`
    : "<p>No runs published yet.</p>";
  const rows = runs
    .map(
      (run) =>
        `<tr><td><a href="${esc(run.href)}">${esc(runName(run.summary).replace(/^Run /, ""))}</a></td>` +
        `<td>${systems(run.summary)}</td><td>${results(run.summary)}</td></tr>`,
    )
    .join("");
  return page(
    "Calendar client acceptance tests",
    RUN_CSS,
    `<main><h1>Calendar client acceptance tests</h1>` +
      `<p class="lead">Acceptance tests of calendar clients against a real server, run on every change. ` +
      `Each run shows every test as a story: its steps with screenshots, and for a failure the error.` +
      (options.repository
        ? ` Tests and how to run them: <a href="${esc(options.repository)}">${esc(options.repository.replace(/^https:\/\//, ""))}</a>.`
        : "") +
      `</p>${latestCard}` +
      (runs.length
        ? `<h2>All runs</h2><table class="runs"><thead><tr><th>Run</th><th>Tested</th><th>Results</th></tr></thead><tbody>${rows}</tbody></table>`
        : "") +
      `</main>`,
    `document.addEventListener('keydown', ev => {
  const a = document.querySelector('.card .btn');
  if (ev.key === 'ArrowRight' && !ev.altKey && !ev.ctrlKey && !ev.metaKey && a) location.href = a.href;
});`,
  );
}

const BASE_CSS = `
*{box-sizing:border-box}
html{color-scheme:light dark}
body{margin:0;font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#1f2328;background:#fff}
a{color:#0969da;text-decoration:none} a:hover{text-decoration:underline}
img{display:block;max-width:100%;height:auto}
.muted{color:#59636e} .sep{color:#8c959f}
code{font:12px ui-monospace,SFMono-Regular,Menlo,monospace;background:#f6f8fa;padding:1px 5px;border-radius:4px}
kbd{font:11px ui-monospace,monospace;border:1px solid #d1d9e0;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#f6f8fa;color:inherit}
.badge{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;padding:1px 8px;border-radius:999px}
.badge.passed{background:#dafbe1;color:#1a7f37} .badge.failed{background:#ffebe9;color:#cf222e} .badge.notAutomated{background:#f6f8fa;color:#59636e}
.num{color:#59636e;font-variant-numeric:tabular-nums} .out{color:#59636e}
.bugnote,.note{color:#9a6700} .bugnote b,.note b{font-weight:600}
@media (prefers-color-scheme:dark){
 body{color:#e6edf3;background:#0d1117} a{color:#4493f8} .muted,.num,.out{color:#9198a1}
 code,kbd{background:#151b23;border-color:#3d444d}
 .badge.passed{background:#12261e;color:#3fb950} .badge.failed{background:#25171c;color:#f85149} .badge.notAutomated{background:#151b23;color:#9198a1}
 .bugnote,.note{color:#d29922}
}
`;

const STORY_CSS = `
body{height:100vh;display:flex;flex-direction:column;overflow:hidden}
header{flex:none;border-bottom:1px solid #d1d9e0;padding:8px 20px;display:flex;gap:20px;align-items:center}
header .t{flex:1;min-width:0}
.crumbs{font-size:12px} .crumbs .sep{margin:0 5px}
h1{font-size:16px;line-height:1.3;margin:2px 0 3px;font-weight:600} h1 .num{font-weight:500;margin-right:2px}
h1 .out{font-weight:400} .meta{font-size:12px;color:#59636e}
.bugnote{font-size:12px;margin-top:3px}
.nav{display:flex;align-items:stretch;gap:8px}
.nav .pos{align-self:center;font-size:12px;color:#59636e;font-variant-numeric:tabular-nums}
.navbtn{display:flex;align-items:center;gap:10px;padding:5px 12px;border:1px solid #d1d9e0;border-radius:8px;color:inherit;width:300px}
.navbtn:hover{border-color:#0969da;background:#f6f8fa;text-decoration:none}
.navbtn .txt{display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.25}
.navbtn .lbl{font-size:11px;color:#59636e;text-transform:uppercase;letter-spacing:.04em}
.navbtn .name{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.navbtn[rel=next] .txt{text-align:right}
.navbtn kbd{font-size:16px;padding:2px 8px;line-height:1.2}
.navbtn.off{opacity:.35}
.keys{font-size:12px;color:#59636e;margin-top:4px} .keys kbd{margin:0 1px}
.viewer{flex:1;min-height:0;display:grid;grid-template-columns:minmax(260px,360px) 1fr}
.steps{list-style:none;margin:0;padding:8px;overflow:auto;border-right:1px solid #d1d9e0;background:#f6f8fa}
.steps>li{display:grid;grid-template-columns:96px 1fr;gap:10px;align-items:start;padding:6px;border-radius:6px;cursor:pointer;font-size:13px;line-height:1.35}
.steps>li:hover{background:#eaeef2}
.steps li.cur{background:#ddf4ff;box-shadow:inset 3px 0 #0969da}
.steps li img,.steps .thumb{border:1px solid #d1d9e0;border-radius:3px}
.steps .thumb{aspect-ratio:16/10;display:grid;place-items:center;color:#cf222e}
.steps li b{color:#59636e}
.steps .thumb.text{color:#59636e;font-size:11px}
.acts{list-style:none;margin:3px 0 0;padding:0;font-size:12px;color:#59636e}
.acts li{padding-left:14px;text-indent:-14px}
.acts li::before{display:inline-block;width:14px;text-indent:0;content:"›"}
.acts li.check::before{content:"✓";color:#1a7f37}
.acts li.failed{color:#cf222e} .acts li.failed::before{content:"✕"}
.acts li.note{font-style:italic;padding-left:0;text-indent:0;margin-top:2px;color:#59636e} .acts li.note::before{content:none}
.steps i.note{display:block;color:#59636e;margin-bottom:2px;font-size:12px}
.stage p.note{margin:0 0 4px;font-style:italic;color:#59636e;font-size:14px}
.stage .acts{font-size:13px;margin:0 0 10px}
.steps li.fail b,.steps li.fail{color:#cf222e}
.steps li.fail.cur{background:#ffebe9;box-shadow:inset 3px 0 #cf222e}
.stage{min-width:0;min-height:0;display:flex;flex-direction:column;padding:12px 20px}
.stage figure{margin:0;flex:1;min-height:0;display:flex;flex-direction:column}
.stage figure[hidden]{display:none}
.stage figcaption{font-size:15px;font-weight:600;margin-bottom:8px}
.stage figcaption b{color:#59636e;font-weight:500;margin-right:6px}
.stage .fail figcaption,.stage .fail figcaption b{color:#cf222e}
.stage pre{flex:none;max-height:35vh;overflow:auto;font:12px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;background:#f6f8fa;border:1px solid #d1d9e0;border-radius:6px;padding:10px;margin:0 0 8px;white-space:pre-wrap}
.stage .trace{margin:0 0 8px;font-size:12px}
.stage .pic{flex:1;min-height:0;display:flex;align-items:flex-start}
.stage .pic a{display:contents}
.stage .pic img{max-height:100%;width:auto;max-width:100%;object-fit:contain;object-position:left top;border:1px solid #d1d9e0;border-radius:6px;cursor:zoom-in}
.empty{padding:20px}
@media (max-width:900px){
 body{height:auto;overflow:auto} header{flex-wrap:wrap} header .t{flex-basis:100%} .navbtn{width:auto;flex:1}
 .viewer{grid-template-columns:1fr} .steps{border-right:0;max-height:40vh}
}
@media (prefers-color-scheme:dark){
 header,.steps,.steps li img,.steps .thumb,.stage .pic img,.stage pre,.navbtn{border-color:#3d444d}
 .navbtn:hover{background:#151b23;border-color:#4493f8}
 .steps{background:#010409} .steps li:hover{background:#151b23}
 .steps li.cur{background:#121d2f;box-shadow:inset 3px 0 #4493f8}
 .steps li.fail,.steps li.fail b,.stage .fail figcaption,.stage .fail figcaption b{color:#f85149}
 .steps li.fail.cur{background:#25171c;box-shadow:inset 3px 0 #f85149}
 .stage pre{background:#151b23}
 .acts li.check::before{color:#3fb950} .acts li.failed{color:#f85149}
}
`;

const STORY_JS = `
(() => {
  const items = [...document.querySelectorAll('.steps > li')];
  let current = 0;
  const show = (n, scroll = true) => {
    if (!items.length) return;
    current = Math.max(0, Math.min(items.length - 1, n));
    items.forEach((li, i) => {
      li.classList.toggle('cur', i === current);
      document.getElementById(li.dataset.id).hidden = i !== current;
    });
    if (scroll) items[current].scrollIntoView({ block: 'nearest' });
    history.replaceState(null, '', '#' + items[current].dataset.id);
  };
  items.forEach((li, i) => li.addEventListener('click', () => show(i)));
  document.addEventListener('keydown', ev => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    const step = { ArrowUp: -1, ArrowDown: 1 }[ev.key];
    if (step) { ev.preventDefault(); show(current + step); return; }
    const rel = { ArrowLeft: 'prev', ArrowRight: 'next' }[ev.key];
    const link = rel && document.querySelector('a[rel=' + rel + ']');
    if (link) location.href = link.href;
  });
  // Open the step named in the URL, else the failure, else the first step
  const byId = id => items.findIndex(li => li.dataset.id === id);
  const fromHash = byId(location.hash.slice(1));
  show(fromHash >= 0 ? fromHash : Math.max(byId('failure'), 0), false);
})();
`;

const RUN_CSS = `
main{max-width:980px;margin:0 auto;padding:20px 24px 60px}
nav.top{font-size:13px;margin-bottom:10px}
h1{font-size:24px;margin:0 0 6px;font-weight:600} h1 .muted{font-weight:400}
.lead{margin:0 0 14px;color:#59636e;max-width:760px}
h2{font-size:19px;margin:32px 0 4px;padding-bottom:6px;border-bottom:1px solid #d1d9e0;display:flex;align-items:center;gap:12px}
h3{font-size:15px;margin:22px 0 2px;display:flex;align-items:center;gap:10px}
h4{font-size:13px;margin:12px 0 2px;color:#59636e;font-weight:600}
.intro{margin:2px 0 8px;color:#59636e;font-size:13px}
.systems{border-collapse:collapse;margin:6px 0 12px;font-size:13px}
.systems th{text-align:left;font-weight:600;padding:2px 16px 2px 0;white-space:nowrap}
.systems td{padding:2px 0}
.totals{display:flex;align-items:center;gap:12px;margin:8px 0}
.pills{display:inline-flex;gap:4px;font-size:12px;font-weight:600}
.pills.big{font-size:14px}
.pill{padding:1px 8px;border-radius:999px;background:#f6f8fa;color:#59636e;font-variant-numeric:tabular-nums}
.pill.passed{background:#dafbe1;color:#1a7f37} .pill.failed{background:#ffebe9;color:#cf222e}
.actions{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}
.btn{display:inline-flex;gap:8px;align-items:center;padding:5px 14px;border:1px solid #d1d9e0;border-radius:8px;color:inherit}
.btn:hover{text-decoration:none;border-color:#0969da}
.btn.primary{background:#0969da;border-color:#0969da;color:#fff} .btn.primary kbd{background:transparent;color:#fff;border-color:#ffffff80}
.toc{border:1px solid #d1d9e0;border-radius:8px;padding:10px 16px;margin:8px 0 0;background:#f6f8fa}
.toc ul{list-style:none;margin:0;padding:0} .toc ul ul{margin:2px 0 8px 14px}
.toc li{padding:1px 0} .toc li>.pills{margin-left:8px;font-size:11px}
ul.tests{list-style:none;margin:0;padding:0}
ul.tests li{display:flex;gap:8px;padding:4px 8px;border-radius:6px;align-items:baseline}
ul.tests li:hover{background:#f6f8fa}
ul.tests a{color:inherit} ul.tests a:hover{color:#0969da;text-decoration:none}
ul.tests .note{font-size:12px;margin-top:1px}
.ic{flex:none;width:16px;text-align:center;font-weight:700}
li.passed .ic{color:#1a7f37} li.failed .ic{color:#cf222e} li.notAutomated .ic,li.notAutomated{color:#8c959f}
.card{border:1px solid #d1d9e0;border-radius:10px;padding:14px 18px;max-width:640px}
.card .date{font-size:17px;font-weight:600}
.card .actions{margin:10px 0 0}
table.runs{border-collapse:collapse;width:100%;font-size:13px;margin-top:8px}
table.runs th{text-align:left;font-weight:600;color:#59636e;border-bottom:1px solid #d1d9e0;padding:6px 10px}
table.runs td{border-bottom:1px solid #d1d9e0;padding:8px 10px;vertical-align:top}
table.runs td:first-child{white-space:nowrap}
@media (prefers-color-scheme:dark){
 h2,.toc,.card,.btn,table.runs th,table.runs td{border-color:#3d444d}
 .lead,.intro,h4,table.runs th{color:#9198a1}
 .toc{background:#010409} ul.tests li:hover{background:#151b23}
 .pill{background:#151b23;color:#9198a1} .pill.passed{background:#12261e;color:#3fb950} .pill.failed{background:#25171c;color:#f85149}
 li.passed .ic{color:#3fb950} li.failed .ic{color:#f85149}
 .btn.primary{background:#1f6feb;border-color:#1f6feb}
}
`;
