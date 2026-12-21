import { test, type Page } from "@playwright/test";
import type { Location } from "@playwright/test/reporter";
import { screenshotLater, takeScreenshot } from "../../support/story.ts";

/** How deep in DSL steps the test is: only the outermost DSL call counts */
let depth = 0;

/**
 * Run a DSL method as a Playwright step: the story reporter lists the steps
 * in its reports, so they read as the test reads. Boxed: a failure points at
 * the spec's line, not into the DSL.
 *
 * Title actions in the imperative ('Click "Team sync" on Wed Dec 23') and
 * checks as "Expect …" ('Expect the grid to show "Team sync"').
 */
export async function step<T>(
  title: string,
  body: () => Promise<T>,
): Promise<T> {
  const location = depth === 0 ? specLocation() : undefined;
  depth++;
  try {
    return await test.step(title, body, { box: true, location });
  } finally {
    depth--;
  }
}

/**
 * Where the spec called the DSL: the reporter shows the comment above that
 * line with the step, so the reports tell what the spec's comments tell
 */
function specLocation(): Location | undefined {
  for (const line of new Error().stack?.split("\n") ?? []) {
    const match = /(?:file:\/\/)?([^\s()]+\.spec\.ts):(\d+):(\d+)/.exec(line);
    if (match) {
      return {
        file: match[1],
        line: Number(match[2]),
        column: Number(match[3]),
      };
    }
  }
  return undefined;
}

/**
 * A step in the UI. An action (not "Expect …") called by the test itself gets
 * a screenshot, taken once its outcome shows (see screenshotLater()); the
 * reporter makes each one a step of the story, with the checks after it.
 */
export async function uiStep<T>(
  page: Page,
  title: string,
  body: () => Promise<T>,
): Promise<T> {
  const action = depth === 0 && !title.startsWith("Expect ");
  // The previous action's outcome, before this action changes the page
  if (action) await takeScreenshot();
  try {
    return await step(title, body);
  } finally {
    if (action) await screenshotLater(page, title);
  }
}

/** A date (YYYY-MM-DD) for step titles, e.g. "Wed Dec 23" */
export function day(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  })
    .format(new Date(`${date}T12:00:00Z`))
    .replace(",", "");
}

/** " on Wed Dec 23", or nothing without a date */
export function on(date?: string): string {
  return date === undefined ? "" : ` on ${day(date)}`;
}

/** An asymmetric matcher such as expect.stringMatching() */
interface Matcher {
  toString(): string;
  asymmetricMatch(other: unknown): boolean;
  sample?: unknown;
}

const isMatcher = (value: unknown): value is Matcher =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as Partial<Matcher>).asymmetricMatch === "function";

const MATCHERS: Record<string, string> = {
  StringMatching: "matching",
  StringContaining: "containing",
  ArrayContaining: "including",
  ObjectContaining: "with",
  StringNotContaining: "not containing",
  StringNotMatching: "not matching",
  ArrayNotContaining: "not including",
};

const isDate = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

/**
 * Expected values for step titles, compact and with dates as days:
 * { date: "2026-12-21", from: "10:00" } becomes 'date Mon Dec 21, from 10:00',
 * nested objects are put in parentheses, lists in brackets.
 */
export function describeValue(value: unknown, nested = false): string {
  if (isDate(value)) return day(value);
  if (isMatcher(value)) {
    // e.g. expect.stringMatching(/^FREQ=DAILY/) becomes 'matching /^FREQ=DAILY/'
    const name = value.toString();
    const sample = describeValue(value.sample, true);
    return `${MATCHERS[name] ?? name} ${sample}`;
  }
  if (typeof value === "string") {
    // Times, time zones and recurrence rules as they are, text in quotes
    return /^\d{2}:\d{2}$|^[A-Z][a-z]+\/[\w/+-]+$|^FREQ=/.test(value)
      ? value
      : JSON.stringify(value);
  }
  if (value instanceof RegExp) return String(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => describeValue(item, false)).join("; ")}]`;
  }
  if (value && typeof value === "object") {
    const fields = Object.entries(value).map(
      ([key, field]) => `${words(key)} ${describeValue(field, true)}`,
    );
    return nested ? `(${fields.join(", ")})` : fields.join(", ");
  }
  return String(value);
}

/** A property name as words: "deletedOccurrences" becomes "deleted occurrences", "rrule" "repeats" */
function words(key: string): string {
  return key === "rrule"
    ? "repeats"
    : key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
}
