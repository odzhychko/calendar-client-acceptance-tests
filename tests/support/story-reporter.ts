import type {
  FullConfig,
  Reporter,
  Suite,
  TestCase,
  TestResult,
  TestStep,
} from "@playwright/test/reporter";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, relative } from "node:path";
import { BUG_ANNOTATIONS, bugOf, type BugOrigin } from "./known-bug.ts";
import {
  actionText,
  describeSystem,
  renderCounts,
  renderRunPage,
  renderStoryPage,
  runName,
  type StoryAction,
  type StoryPage,
  type StoryStep,
} from "./story-html.ts";
import {
  INTROS,
  isBugGroup,
  place,
  rank,
  type Placement,
} from "./story-groups.ts";
import { CHECK_PREFIX, STORY_ATTACHMENT_PREFIX } from "./story.ts";

interface Options {
  outputFolder?: string;
}

interface Entry {
  test: TestCase;
  result: TestResult;
  folder: string;
  placement: Placement;
  bug?: { origin: BugOrigin; summary: string };
  /** For the HTML step viewer, written in onEnd once the order of all stories is known */
  story?: StoryPage;
}

/** A system under test, as playwright.config.ts passes it in the metadata */
export interface SystemUnderTest {
  name: string;
  /** Branch or tag */
  ref: string;
  /** Checked-out commit, if known */
  commit?: string;
  /** Web address of the repository, e.g. https://github.com/nextcloud/calendar */
  repository?: string;
}

/** Summary of a run, written to <outputFolder>/run.json for scripts/publish-results.ts */
export interface RunSummary {
  /** ISO 8601 start of the run */
  date: string;
  systems: SystemUnderTest[];
  passed: number;
  failed: number;
  notAutomated: number;
  /** In the order of the report */
  tests: (Placement & {
    title: string;
    status: string;
    bug?: { origin: BugOrigin; summary: string };
    /** Story README relative to the output folder, if the test ran */
    story?: string;
    /** Story HTML page relative to the output folder, if the test ran */
    page?: string;
  })[];
}

const statusIcon: Record<string, string> = {
  passed: "✅",
  failed: "❌",
  timedOut: "⏱️",
  skipped: "⏭️",
  interrupted: "⛔",
  notAutomated: "⏭️",
};

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

// eslint-disable-next-line no-control-regex
const stripAnsi = (text: string) => text.replace(/\u001b\[[0-9;]*m/g, "");

function failedStep(steps: TestStep[]): TestStep | undefined {
  for (const step of steps) {
    if (step.category === "test.step" && step.error) {
      return failedStep(step.steps) ?? step;
    }
  }
  return undefined;
}

/** A DSL call (a step of dsl/step.ts) or an expect() of the spec */
const isAction = (step: TestStep) =>
  step.category === "test.step" || step.category === "expect";

const isCheck = (step: TestStep) =>
  step.category === "expect" || step.title.startsWith(CHECK_PREFIX);

/** A step's title without the check prefix: the reports show a check mark */
const titleOf = (step: TestStep) =>
  step.title.startsWith(CHECK_PREFIX)
    ? step.title.slice(CHECK_PREFIX.length)
    : step.title;

const actionOf = (step: TestStep, notes: Notes): StoryAction => ({
  title: titleOf(step),
  check: isCheck(step),
  failed: !!step.error,
  note: notes.of(step),
});

const isComment = (line: string) => line.trim().startsWith("//");

/**
 * The spec's comments, as notes to the steps: a step gets the comment right
 * above the line that called it, or the one heading the block of code
 * (between blank lines) it is in. Each comment goes to the first step only.
 */
class Notes {
  private readonly files = new Map<string, string[]>();
  private readonly used = new Set<string>();

  of(step: TestStep): string | undefined {
    const location = step.location;
    if (!location?.file.endsWith(".spec.ts")) return undefined;
    const lines = this.lines(location.file);
    const line = (index: number) => lines[index] ?? "";
    let i = location.line - 2;
    if (!isComment(line(i))) {
      // Up to the start of the block: a blank line or a function's body
      while (
        i >= 0 &&
        line(i).trim() !== "" &&
        !isComment(line(i)) &&
        !line(i).trimEnd().endsWith("{")
      ) {
        i--;
      }
      if (!isComment(line(i))) return undefined;
    }
    const key = `${location.file}:${i}`;
    if (this.used.has(key)) return undefined;
    this.used.add(key);
    const comment: string[] = [];
    for (; i >= 0 && isComment(line(i)); i--) {
      comment.unshift(
        line(i)
          .trim()
          .replace(/^\/\/\s?/, ""),
      );
    }
    return comment.join(" ").trim() || undefined;
  }

  private lines(file: string): string[] {
    let lines = this.files.get(file);
    if (!lines) {
      try {
        lines = readFileSync(file, "utf8").split("\n");
      } catch {
        lines = [];
      }
      this.files.set(file, lines);
    }
    return lines;
  }
}

/** The title of a story screenshot: "story 03: Click "Update"" → 'Click "Update"' */
const screenshotTitle = (name: string) =>
  name.slice(STORY_ATTACHMENT_PREFIX.length).replace(/^\d+: /, "");

/**
 * The test as text, in order: each UI action that has a screenshot is a
 * numbered part of the story, the checks and server calls after it are listed
 * under it; those before the first action (seeding) make the setup.
 */
function scriptOf(steps: TestStep[], screenshots: string[]): StoryStep[] {
  const notes = new Notes();
  const script: StoryStep[] = [];
  let part: StoryStep | undefined;
  for (const step of steps) {
    if (!isAction(step)) continue;
    const number = script.filter((p) => p.number).length;
    if (step.title === screenshots[number]) {
      part = {
        title: step.title,
        number: number + 1,
        actions: [],
        failed: !!step.error,
        note: notes.of(step),
      };
      script.push(part);
      continue;
    }
    if (!part) {
      part = { title: "Setup", actions: [], failed: false };
      script.push(part);
    }
    part.actions.push(actionOf(step, notes));
    part.failed ||= !!step.error;
  }
  return script;
}

/** The script as markdown: a bold line per part, its actions as a list */
function scriptMarkdown(script: StoryStep[]): string[] {
  return script.flatMap((part) => [
    ...(part.note ? [`*${part.note}*`, ""] : []),
    `**${part.number ? `${part.number}. ` : ""}${part.title}**${part.failed ? " ❌" : ""}`,
    "",
    ...part.actions.flatMap((action) => [
      ...(action.note ? [`- *${action.note}*`] : []),
      `- ${actionText(action)}`,
    ]),
    ...(part.actions.length ? [""] : []),
  ]);
}

/**
 * Writes every test as a "story": the screenshots of its story steps in order, and
 * on failure the failing step, the error and the failure screenshot. Each story is
 * written twice, as markdown (story-report/<spec>/<test>/README.md, for reading in
 * an editor) and as an HTML step viewer with links to the previous and next story
 * (index.html next to it, for the browser and GitHub Pages). story-report/README.md
 * and story-report/index.html index all stories, grouped as story-groups.ts says.
 */
export default class StoryReporter implements Reporter {
  private readonly outputFolder: string;
  private rootDir = "";
  private systems: SystemUnderTest[] = [];
  private startTime = new Date();
  private readonly entries = new Map<string, Entry>();

  constructor(options: Options = {}) {
    this.outputFolder = options.outputFolder ?? "story-report";
  }

  onBegin(config: FullConfig, _suite: Suite): void {
    this.rootDir = config.rootDir;
    const systems: unknown = config.metadata.systems;
    this.systems = Array.isArray(systems) ? (systems as SystemUnderTest[]) : [];
    this.startTime = new Date();
    rmSync(this.outputFolder, { recursive: true, force: true });
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const spec = relative(this.rootDir, test.location.file);
    const describe = test.titlePath().slice(3, -1).join(" › ");
    const bug = bugOf(test.annotations);
    const placement = place(spec, describe, bug);
    if (result.status === "skipped") {
      this.entries.set(test.id, { test, result, folder: "", placement, bug });
      return;
    }
    const folder = join(
      this.outputFolder,
      spec.replace(/\.spec\.ts$/, ""),
      slug(test.title),
    );
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });

    const indexLink = relative(folder, join(this.outputFolder, "README.md"));
    const lines = [
      `[← All stories](${indexLink})`,
      "",
      `# ${test.title}`,
      "",
      `${statusIcon[result.status] ?? ""} **${result.status}** · ${(result.duration / 1000).toFixed(1)}s` +
        ` · \`${relative(process.cwd(), test.location.file)}:${test.location.line}\`` +
        (describe ? ` · ${describe}` : "") +
        (result.retry ? ` · retry ${result.retry}` : ""),
      "",
      ...(bug
        ? [`> **${BUG_ANNOTATIONS[bug.origin]}:** ${bug.summary}`, ""]
        : []),
    ];
    const story: StoryPage = {
      title: test.title,
      crumbs: [placement.block, placement.group, placement.subgroup].filter(
        (crumb): crumb is string => !!crumb,
      ),
      status: result.status,
      duration: `${(result.duration / 1000).toFixed(1)}s`,
      location: `${relative(process.cwd(), test.location.file)}:${test.location.line}`,
      retry: result.retry,
      bug: bug && {
        label: BUG_ANNOTATIONS[bug.origin],
        summary: bug.summary,
      },
      steps: [],
    };

    // The screenshots, in the order of the actions that took them
    const screenshots = result.attachments.filter(
      (attachment) =>
        attachment.name.startsWith(STORY_ATTACHMENT_PREFIX) && attachment.body,
    );
    const script = scriptOf(
      result.steps,
      screenshots.map((attachment) => screenshotTitle(attachment.name)),
    );
    const shots: string[] = [];
    for (const part of script) {
      const attachment = part.number && screenshots[part.number - 1];
      const extension =
        attachment &&
        { "image/png": "png", "image/jpeg": "jpg" }[attachment.contentType];
      if (attachment && attachment.body && extension) {
        part.image = `${String(part.number).padStart(2, "0")}.${extension}`;
        writeFileSync(join(folder, part.image), attachment.body);
        shots.push(
          `### ${part.number}. ${part.title}`,
          "",
          `![${part.title}](${part.image})`,
          "",
        );
      }
    }
    story.steps = script;
    if (script.length) {
      lines.push("## Steps", "", ...scriptMarkdown(script));
    }
    if (shots.length) {
      lines.push("## Screenshots", "", ...shots);
    }

    if (result.status !== "passed") {
      const step = failedStep(result.steps);
      const failure: NonNullable<StoryPage["failure"]> = {
        step: step && titleOf(step),
        errors: [],
      };
      story.failure = failure;
      lines.push(
        `## ${statusIcon[result.status] ?? ""} ${step ? `Failed: ${titleOf(step)}` : "Failed"}`,
        "",
      );
      for (const error of result.errors) {
        const message = stripAnsi(error.message ?? error.value ?? "").trim();
        failure.errors.push(message);
        lines.push("```", message, "```", "");
      }
      const screenshot = result.attachments.find(
        (a) => a.name === "screenshot" && a.path,
      );
      // A failed story step has its own screenshot, taken as it failed
      const shown = script.some((part) => part.failed && part.image);
      if (screenshot?.path && !shown) {
        copyFileSync(screenshot.path, join(folder, "failure.png"));
        failure.screenshot = "failure.png";
        lines.push("![Page at failure](failure.png)", "");
      }
      const trace = result.attachments.find(
        (a) => a.name === "trace" && a.path,
      );
      if (trace?.path) {
        failure.trace = `npx playwright show-trace ${relative(process.cwd(), trace.path)}`;
        lines.push(`Trace: \`${failure.trace}\``, "");
      }
    }

    writeFileSync(join(folder, "README.md"), lines.join("\n"));
    this.entries.set(test.id, { test, result, folder, placement, bug, story });
  }

  onEnd(): void {
    mkdirSync(this.outputFolder, { recursive: true });
    const summary = this.summarize();
    writeFileSync(
      join(this.outputFolder, "run.json"),
      JSON.stringify(summary, null, 2) + "\n",
    );
    writeFileSync(
      join(this.outputFolder, "README.md"),
      renderRun(summary) + "\n",
    );
    this.writeHtml(summary);
    console.log(
      `Stories written to ${join(this.outputFolder, "README.md")} and ${join(this.outputFolder, "index.html")}`,
    );
  }

  private writeHtml(summary: RunSummary): void {
    const run = runName(summary);
    const pages = this.sortedEntries().filter(
      (entry): entry is Entry & { story: StoryPage } => !!entry.story,
    );
    const link = (from: string, entry: Entry & { story: StoryPage }) => ({
      title: entry.story.title,
      href: relative(from, join(entry.folder, "index.html")),
    });
    pages.forEach((entry, i) => {
      const { folder, story } = entry;
      const html = renderStoryPage(story, {
        index: relative(folder, join(this.outputFolder, "index.html")),
        run,
        position: i + 1,
        total: pages.length,
        prev: i > 0 ? link(folder, pages[i - 1]) : undefined,
        next: i < pages.length - 1 ? link(folder, pages[i + 1]) : undefined,
      });
      writeFileSync(join(folder, "index.html"), html);
    });
    writeFileSync(
      join(this.outputFolder, "index.html"),
      renderRunPage(summary),
    );
  }

  /** In the order of the report: by block and group, then by file and line */
  private sortedEntries(): Entry[] {
    const key = (entry: Entry) => rank(entry.placement);
    return [...this.entries.values()].sort((a, b) => {
      const [blockA, groupA] = key(a);
      const [blockB, groupB] = key(b);
      return (
        blockA - blockB ||
        groupA - groupB ||
        a.test.location.file.localeCompare(b.test.location.file) ||
        a.test.location.line - b.test.location.line
      );
    });
  }

  private summarize(): RunSummary {
    const tests = this.sortedEntries().map(
      ({ test, result, folder, placement, bug }) => ({
        ...placement,
        title: test.title,
        status: test.annotations.some((a) => a.type === "fixme")
          ? "notAutomated"
          : result.status,
        bug,
        story: folder
          ? relative(this.outputFolder, join(folder, "README.md"))
          : undefined,
        page: folder
          ? relative(this.outputFolder, join(folder, "index.html"))
          : undefined,
      }),
    );
    const count = (predicate: (status: string) => boolean) =>
      tests.filter((t) => predicate(t.status)).length;
    return {
      date: this.startTime.toISOString(),
      systems: this.systems,
      passed: count((s) => s === "passed"),
      failed: count((s) => !["passed", "skipped", "notAutomated"].includes(s)),
      notAutomated: count((s) => s === "notAutomated"),
      tests,
    };
  }
}

function renderRun(summary: RunSummary): string {
  const lines = [
    "# Test stories",
    "",
    runName(summary),
    "",
    ...summary.systems.map(
      (system) => `- **${system.name}:** ${describeSystem(system)}`,
    ),
    "",
    renderCounts(summary),
  ];
  // A heading, with the blank lines around it
  const heading = (text: string, intro?: string) => {
    if (lines.at(-1) !== "") lines.push("");
    lines.push(text, "");
    if (intro) lines.push(intro, "");
  };
  let [block, group, subgroup] = ["", "", ""];
  for (const test of summary.tests) {
    if (test.block !== block) {
      block = test.block;
      group = subgroup = "";
      heading(`## ${block}`, INTROS[block]);
    }
    if (test.group !== group) {
      group = test.group;
      subgroup = "";
      heading(`### ${group}`, INTROS[group]);
    }
    if (test.subgroup && test.subgroup !== subgroup) {
      subgroup = test.subgroup;
      heading(`#### ${subgroup}`);
    }
    const icon = statusIcon[test.status] ?? "";
    lines.push(
      test.story
        ? `- ${icon} [${test.title}](${test.story})`
        : `- ${icon} ${test.title}${test.status === "notAutomated" ? " *(not automated yet)*" : ""}`,
    );
    if (test.bug) {
      // A bug group names the origin already
      lines.push(
        isBugGroup(test.group)
          ? `  - ${test.bug.summary}`
          : `  - *${BUG_ANNOTATIONS[test.bug.origin]}:* ${test.bug.summary}`,
      );
    }
  }
  return lines.join("\n");
}
