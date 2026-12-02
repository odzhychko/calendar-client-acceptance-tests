// HTML pages of the story report (see story-reporter.ts): one step viewer per
// story, with links to the previous and next story, and an index of the run.
// The pages are self-contained (inline CSS and JS) so they work from file://
// and on GitHub Pages.

/** A story as the story reporter collected it; paths are relative to the story's folder */
export interface StoryPage {
  title: string;
  group: string;
  status: string;
  /** e.g. "5.6s" */
  duration: string;
  /** e.g. "tests/…/01-non-recurring-events.spec.ts:8" */
  location: string;
  retry: number;
  steps: { title: string; image?: string }[];
  failure?: {
    step?: string;
    errors: string[];
    screenshot?: string;
    /** Command that opens the trace */
    trace?: string;
  };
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

export interface RunPage {
  run: string;
  systems: Record<string, string>;
  counts: string;
  tests: {
    group: string;
    title: string;
    status: string;
    href?: string;
  }[];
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

function badge(status: string): string {
  const kind = status === "passed" ? "passed" : "failed";
  return `<span class="badge ${kind}">${statusIcon(status)} ${esc(status)}</span>`;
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
  const { num, action, outcome } = splitTitle(story.title);
  const meta = [
    badge(story.status),
    esc(story.duration),
    `<code>${esc(story.location)}</code>`,
    ...(story.retry ? [`retry ${story.retry}`] : []),
  ].join(' <span class="sep">·</span> ');

  const header = `<header>
<div class="t">
<div class="crumbs"><a href="${esc(nav.index)}">${esc(nav.run)}</a><span class="sep">›</span><span class="muted">${esc(story.group)}</span></div>
<h1>${num ? `<span class="num">${esc(num)}</span>` : ""}${esc(action)}${outcome ? ` <span class="out">— ${esc(outcome)}</span>` : ""}</h1>
<div class="meta">${meta}</div>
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

  story.steps.forEach((step, i) => {
    const id = `step-${i + 1}`;
    items.push(
      `<li data-id="${id}">${step.image ? `<img src="${esc(step.image)}" alt="" loading="lazy">` : '<span class="thumb"></span>'}` +
        `<span><b>${i + 1}.</b> ${esc(step.title)}</span></li>`,
    );
    stages.push(
      `<figure id="${id}" hidden><figcaption><b>${i + 1} / ${story.steps.length}</b> ${esc(step.title)}</figcaption>` +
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

export function renderRunPage(run: RunPage): string {
  const rows: string[] = [];
  let group = "";
  for (const test of run.tests) {
    if (test.group !== group) {
      if (group) rows.push("</ul>");
      group = test.group;
      rows.push(`<h2>${esc(group)}</h2><ul>`);
    }
    const icon = `<span class="ic ${test.status}">${statusIcon(test.status)}</span>`;
    rows.push(
      test.href
        ? `<li>${icon}<a href="${esc(test.href)}">${esc(test.title)}</a></li>`
        : `<li class="muted">${icon}${esc(test.title)}${test.status === "notAutomated" ? " <i>(not automated yet)</i>" : ""}</li>`,
    );
  }
  if (group) rows.push("</ul>");
  const systems = Object.entries(run.systems)
    .map(([name, value]) => `<div><b>${esc(name)}:</b> ${esc(value)}</div>`)
    .join("");
  const first = run.tests.find((test) => test.href);
  return page(
    `Test stories — ${run.run}`,
    RUN_CSS,
    `<main><h1>Test stories</h1><p class="muted">${esc(run.run)}</p>${systems}<p>${esc(run.counts)}</p>` +
      (first
        ? `<p class="start"><a rel="next" href="${esc(first.href ?? "")}">Start with the first story <kbd>→</kbd></a></p>`
        : "") +
      `${rows.join("")}</main>`,
    `document.addEventListener('keydown', ev => {
  const a = document.querySelector('a[rel=next]');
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
.badge.passed{background:#dafbe1;color:#1a7f37} .badge.failed{background:#ffebe9;color:#cf222e}
.ic{display:inline-block;width:18px;text-align:center;color:#cf222e} .ic.passed{color:#1a7f37} .ic.notAutomated,.ic.skipped{color:#8c959f}
@media (prefers-color-scheme:dark){
 body{color:#e6edf3;background:#0d1117} a{color:#4493f8} .muted{color:#9198a1}
 code,kbd{background:#151b23;border-color:#3d444d}
 .badge.passed{background:#12261e;color:#3fb950} .badge.failed{background:#25171c;color:#f85149}
 .ic{color:#f85149} .ic.passed{color:#3fb950}
}
`;

const STORY_CSS = `
body{height:100vh;display:flex;flex-direction:column;overflow:hidden}
header{flex:none;border-bottom:1px solid #d1d9e0;padding:8px 20px;display:flex;gap:20px;align-items:center}
header .t{flex:1;min-width:0}
.crumbs{font-size:12px} .crumbs .sep{margin:0 4px}
h1{font-size:16px;line-height:1.3;margin:2px 0 3px;font-weight:600} h1 .num{color:#59636e;font-weight:500;margin-right:6px}
h1 .out{color:#59636e;font-weight:400} .meta{font-size:12px;color:#59636e}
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
.steps li{display:grid;grid-template-columns:96px 1fr;gap:10px;align-items:start;padding:6px;border-radius:6px;cursor:pointer;font-size:13px;line-height:1.35}
.steps li:hover{background:#eaeef2}
.steps li.cur{background:#ddf4ff;box-shadow:inset 3px 0 #0969da}
.steps li img,.steps .thumb{border:1px solid #d1d9e0;border-radius:3px}
.steps .thumb{aspect-ratio:16/10;display:grid;place-items:center;color:#cf222e}
.steps li b{color:#59636e}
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
}
`;

const STORY_JS = `
(() => {
  const items = [...document.querySelectorAll('.steps li')];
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
main{max-width:1100px;margin:0 auto;padding:16px 20px 40px}
h1{font-size:20px;margin:0 0 2px} h2{font-size:15px;margin:18px 0 4px}
ul{margin:0;padding:0;list-style:none} li{padding:2px 0;display:flex;gap:6px}
.start a{display:inline-flex;gap:8px;align-items:center;padding:5px 12px;border:1px solid #d1d9e0;border-radius:8px}
.start kbd{font-size:14px}
@media (prefers-color-scheme:dark){.start a{border-color:#3d444d}}
`;
