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
import { STORY_ATTACHMENT_PREFIX } from "./story.ts";

interface Options {
  outputFolder?: string;
}

interface Entry {
  test: TestCase;
  result: TestResult;
  folder: string;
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
 * Writes every test as a markdown "story" (story-report/<spec>/<test>/README.md):
 * the screenshots of its story steps in order, and on failure the failing step,
 * the error and the failure screenshot. story-report/README.md indexes all stories.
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
      if (extension) {
        const file = `${String(index).padStart(2, "0")}.${extension}`;
        writeFileSync(join(folder, file), attachment.body);
        lines.push(`![${title}](${file})`, "");
      }
    }

    if (result.status !== "passed") {
      const step = failedStep(result.steps);
      lines.push(
        `## ${statusIcon[result.status] ?? ""} ${step ? `Failed: ${step.title}` : "Failed"}`,
        "",
      );
      for (const error of result.errors) {
        lines.push(
          "```",
          stripAnsi(error.message ?? error.value ?? "").trim(),
          "```",
          "",
        );
      }
      const screenshot = result.attachments.find(
        (a) => a.name === "screenshot" && a.path,
      );
      if (screenshot?.path) {
        copyFileSync(screenshot.path, join(folder, "failure.png"));
        lines.push("![Page at failure](failure.png)", "");
      }
      const trace = result.attachments.find(
        (a) => a.name === "trace" && a.path,
      );
      if (trace?.path) {
        lines.push(
          `Trace: \`npx playwright show-trace ${relative(process.cwd(), trace.path)}\``,
          "",
        );
      }
    }

    writeFileSync(join(folder, "README.md"), lines.join("\n"));
    this.entries.set(test.id, { test, result, folder });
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
    console.log(`Stories written to ${join(this.outputFolder, "README.md")}`);
  }

  private summarize(): RunSummary {
    const entries = [...this.entries.values()].sort(
      (a, b) =>
        a.test.location.file.localeCompare(b.test.location.file) ||
        a.test.location.line - b.test.location.line,
    );
    const tests = entries.map(({ test, result, folder }) => ({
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
