import { test, type Page } from "@playwright/test";
import type { Location } from "@playwright/test/reporter";
import { WEEKDAYS } from "../../support/dates.ts";
import {
  CHECK_PREFIX,
  screenshotLater,
  takeScreenshot,
} from "../../support/story.ts";
import { dateOf, type Day } from "./words.ts";

/** How deep in DSL steps the test is: only the outermost DSL call counts */
let depth = 0;

/**
 * Run a DSL method as a Playwright step: the story reporter lists the steps
 * in its reports, so they read as the test reads. Boxed: a failure points at
 * the spec's line, not into the DSL.
 *
 * Title actions in the imperative ('Click "Team sync" on Wed Dec 23'), and
 * use check() for checks.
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
 * A check as a step, titled with what is to be seen, from the point of view of
 * who sees it ('User sees "Team sync" on Wed Dec 23', 'Server has …'). The
 * reporter shows it with a check mark.
 */
export async function check(
  title: string,
  body: () => Promise<void>,
): Promise<void> {
  await step(`${CHECK_PREFIX}${title}`, body);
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
 * Something the user does in the UI. Called by the test itself, it gets a
 * screenshot, taken once its outcome shows (see screenshotLater()); the
 * reporter makes each one a step of the story, with the checks after it.
 */
export async function act<T>(
  page: Page,
  title: string,
  body: () => Promise<T>,
): Promise<T> {
  const action = depth === 0;
  // The previous action's outcome, before this action changes the page
  if (action) await takeScreenshot();
  try {
    return await step(title, body);
  } finally {
    if (action) await screenshotLater(page, title);
  }
}

/** A day (a weekday of this week or a date) for step titles, e.g. "Wed Dec 23" */
export function day(when: Day): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  })
    .format(new Date(`${dateOf(when)}T12:00:00Z`))
    .replace(",", "");
}

/** " on Wed Dec 23", or nothing without a day */
export function on(when?: Day): string {
  return when === undefined ? "" : ` on ${day(when)}`;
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

const isDay = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) ||
  (WEEKDAYS as readonly string[]).includes(value);

/**
 * "monday", "monday 14:00", "2026-12-21" or "monday–friday" as "Mon Dec 21",
 * "Mon Dec 21 14:00" or "Mon Dec 21–Fri Dec 25"
 */
export function dayText(value: string): string | undefined {
  const range =
    /^(\S+?)\s*–\s*(\S+)$/.exec(value) ?? /^([a-z]+)-([a-z]+)$/.exec(value);
  if (range && isDay(range[1]) && isDay(range[2])) {
    return `${day(range[1])}–${day(range[2])}`;
  }
  const match = /^(\S+)(?: (\d{2}:\d{2}))?$/.exec(value);
  if (!match || !isDay(match[1])) return undefined;
  return match[2] ? `${day(match[1])} ${match[2]}` : day(match[1]);
}

/**
 * Expected values for step titles, compact and with days as dates:
 * { on: "monday", at: "10:00" } becomes 'on Mon Dec 21, at 10:00'; nested
 * objects are put in parentheses, lists in brackets.
 */
export function describeValue(value: unknown, nested = false): string {
  if (isMatcher(value)) {
    // e.g. expect.stringMatching(/^FREQ=DAILY/) becomes 'matching /^FREQ=DAILY/'
    const name = value.toString();
    if (name === "Anything") return "anything";
    if (name === "Any") {
      return `any ${(value.sample as { name?: string }).name ?? "value"}`;
    }
    const sample = describeValue(value.sample, true);
    return `${MATCHERS[name] ?? name} ${sample}`;
  }
  if (typeof value === "string") {
    // Days, times, time zones and recurrence rules as they are, text in quotes
    return (
      dayText(value) ??
      (/^\d{2}:\d{2}(\s*[–-]\s*\d{2}:\d{2})?$|^all day$|^[A-Z][a-z]+\/[\w/+-]+$|^FREQ=|^(daily|weekly|monthly|yearly)$/.test(
        value,
      )
        ? value
        : JSON.stringify(value))
    );
  }
  if (value instanceof RegExp) return String(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => describeValue(item, false)).join("; ")}]`;
  }
  if (value && typeof value === "object") {
    const fields = Object.entries(value).map(
      ([key, field]) =>
        `${dayText(key) ?? words(key)} ${describeValue(field, true)}`,
    );
    return nested ? `(${fields.join(", ")})` : fields.join(", ");
  }
  return String(value);
}

/** A property name as words: "timeZone" becomes "time zone" */
function words(key: string): string {
  return key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
}
