import type {
  FullConfig,
  Reporter,
  Suite,
  TestCase,
  TestResult,
  TestStep,
} from "@playwright/test/reporter";
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import {
  renderRunPage,
  renderStoryPage,
  type StoryPage,
} from "./story-html.ts";
import { STORY_ATTACHMENT_PREFIX } from "./story.ts";

interface Options {
  outputFolder?: string;
}

interface Entry {
  test: TestCase;
  result: TestResult;
  folder: string;
  /** For the HTML step viewer, written in onEnd once the order of all stories is known */
  story?: StoryPage;
}

const statusIcon: Record<string, string> = {
  passed: "✅",
  failed: "❌",
  timedOut: "⏱️",
  skipped: "⏭️",
  interrupted: "⛔",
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

/**
 * Writes every test as a "story": the screenshots of its story steps in order, and
 * on failure the failing step, the error and the failure screenshot. Each story is
 * written twice, as markdown (story-report/<spec>/<test>/README.md, for reading in
 * an editor) and as an HTML step viewer with links to the previous and next story
 * (index.html next to it, for the browser and GitHub Pages). story-report/README.md
 * and story-report/index.html index all stories.
 */
/** Summary of a run, written to <outputFolder>/run.json for scripts/publish-results.ts */
export interface RunSummary {
  /** ISO 8601 start of the run */
  date: string;
  /** Tested systems, e.g. { "Nextcloud Calendar": "feat/… (fa98bc6ddb62)" } */
  systems: Record<string, string>;
  passed: number;
  failed: number;
  notAutomated: number;
  tests: {
    group: string;
    title: string;
    status: string;
    /** Story README relative to the output folder, if the test ran */
    story?: string;
    /** Story HTML page relative to the output folder, if the test ran */
    page?: string;
  }[];
}

export default class StoryReporter implements Reporter {
  private readonly outputFolder: string;
  private rootDir = "";
  private metadata: Record<string, unknown> = {};
  private startTime = new Date();
  private readonly entries = new Map<string, Entry>();

  constructor(options: Options = {}) {
    this.outputFolder = options.outputFolder ?? "story-report";
  }

  onBegin(config: FullConfig, _suite: Suite): void {
    this.rootDir = config.rootDir;
    this.metadata = config.metadata;
    this.startTime = new Date();
    rmSync(this.outputFolder, { recursive: true, force: true });
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    if (result.status === "skipped") {
      this.entries.set(test.id, { test, result, folder: "" });
      return;
    }
    const spec = relative(this.rootDir, test.location.file).replace(
      /\.spec\.ts$/,
      "",
    );
    const folder = join(this.outputFolder, spec, slug(test.title));
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });

    const describe = test.titlePath().slice(3, -1).join(" › ");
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
    ];
    const story: StoryPage = {
      title: test.title,
      group: describe || relative(this.rootDir, test.location.file),
      status: result.status,
      duration: `${(result.duration / 1000).toFixed(1)}s`,
      location: `${relative(process.cwd(), test.location.file)}:${test.location.line}`,
      retry: result.retry,
      steps: [],
    };

    let index = 0;
    for (const attachment of result.attachments) {
      if (
        !attachment.name.startsWith(STORY_ATTACHMENT_PREFIX) ||
        !attachment.body
      ) {
        continue;
      }
      const title = attachment.name
        .slice(STORY_ATTACHMENT_PREFIX.length)
        .replace(/^\d+: /, "");
      lines.push(`## ${++index}. ${title}`, "");
      const extension = { "image/png": "png", "image/jpeg": "jpg" }[
        attachment.contentType
      ];
      let image: string | undefined;
      if (extension) {
        image = `${String(index).padStart(2, "0")}.${extension}`;
        writeFileSync(join(folder, image), attachment.body);
        lines.push(`![${title}](${image})`, "");
      }
      story.steps.push({ title, image });
    }

    if (result.status !== "passed") {
      const step = failedStep(result.steps);
      const failure: NonNullable<StoryPage["failure"]> = {
        step: step?.title,
        errors: [],
      };
      story.failure = failure;
      lines.push(
        `## ${statusIcon[result.status] ?? ""} ${step ? `Failed: ${step.title}` : "Failed"}`,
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
      if (screenshot?.path) {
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
    this.entries.set(test.id, { test, result, folder, story });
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
    const run = `Run ${summary.date.replace("T", " ").slice(0, 16)} UTC`;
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
      renderRunPage({
        run,
        systems: summary.systems,
        counts: renderCounts(summary),
        tests: summary.tests.map((test) => ({ ...test, href: test.page })),
      }),
    );
  }

  private sortedEntries(): Entry[] {
    return [...this.entries.values()].sort(
      (a, b) =>
        a.test.location.file.localeCompare(b.test.location.file) ||
        a.test.location.line - b.test.location.line,
    );
  }

  private summarize(): RunSummary {
    const tests = this.sortedEntries().map(({ test, result, folder }) => ({
      // The describe block, e.g. "01 Non-recurring events", or the file
      group:
        test.parent.title && test.parent.parent?.type === "file"
          ? test.parent.title
          : relative(this.rootDir, test.location.file),
      title: test.title,
      status: test.annotations.some((a) => a.type === "fixme")
        ? "notAutomated"
        : result.status,
      story: folder
        ? relative(this.outputFolder, join(folder, "README.md"))
        : undefined,
      page: folder
        ? relative(this.outputFolder, join(folder, "index.html"))
        : undefined,
    }));
    const count = (predicate: (status: string) => boolean) =>
      tests.filter((t) => predicate(t.status)).length;
    return {
      date: this.startTime.toISOString(),
      systems: Object.fromEntries(
        Object.entries(this.metadata)
          // Added by Playwright itself
          .filter(([name]) => name !== "actualWorkers")
          .map(([name, value]) => [name, String(value)]),
      ),
      passed: count((s) => s === "passed"),
      failed: count((s) => !["passed", "skipped", "notAutomated"].includes(s)),
      notAutomated: count((s) => s === "notAutomated"),
      tests,
    };
  }
}

/** One line summary of a run, e.g. "✅ 6 passed · ❌ 0 failed · ⏭️ 32 not automated yet" */
export function renderCounts(summary: RunSummary): string {
  return (
    `✅ ${summary.passed} passed · ❌ ${summary.failed} failed · ` +
    `⏭️ ${summary.notAutomated} not automated yet`
  );
}

function renderRun(summary: RunSummary): string {
  const lines = [
    "# Test stories",
    "",
    `Run ${summary.date.replace("T", " ").slice(0, 16)} UTC`,
    "",
    ...Object.entries(summary.systems).map(
      ([name, value]) => `- **${name}:** ${value}`,
    ),
    "",
    renderCounts(summary),
  ];
  let currentGroup = "";
  for (const test of summary.tests) {
    if (test.group !== currentGroup) {
      currentGroup = test.group;
      lines.push("", `## ${test.group}`, "");
    }
    const icon =
      test.status === "notAutomated" ? "⏭️" : (statusIcon[test.status] ?? "");
    lines.push(
      test.story
        ? `- ${icon} [${test.title}](${test.story})`
        : `- ${icon} ${test.title}${test.status === "notAutomated" ? " *(not automated yet)*" : ""}`,
    );
  }
  return lines.join("\n");
}
