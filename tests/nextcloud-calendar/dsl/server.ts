import { expect, type APIRequestContext } from "@playwright/test";
import type { CalDavClient } from "../../support/caldav.ts";
import {
  addDays,
  epochToBrowserTime,
  icalDate,
  icalUtc,
} from "../../support/dates.ts";
import {
  parseEvent,
  vevent,
  type EventData,
  type ExceptionData,
  type StoredEvent,
  type StoredMoment,
} from "../../support/ical.ts";
import { setEmail, type User } from "../../support/nextcloud.ts";
import { check, describeValue, step } from "./step.ts";
import {
  dateOf,
  datesOf,
  momentOf,
  timesOf,
  type Day,
  type Days,
  type Time,
} from "./words.ts";

/** An event added with Server.addEvent(), to refer to it later, e.g. in a link */
export interface SeededEvent {
  uid: string;
  title: string;
  /** The calendar's name, e.g. "Personal" */
  calendar: string;
  /** How it was stored, as Server.has() sees it */
  view: SeriesView;
}

/** Where to look: a calendar by its name; "Personal" if not given */
interface InCalendar {
  calendar?: string;
}

/** An event to add, in the DSL's words */
export interface NewEvent extends InCalendar {
  /** The day of the event, or of the first occurrence */
  on?: Day;
  /**
   * Every day from the first to the last day given ("monday–friday"): short
   * for on, repeats: "daily" and times
   */
  daily?: Days;
  /** "14:00–15:00" or "all day" */
  at: Time;
  /** "daily" or "weekly", or a whole RRULE value ("FREQ=WEEKLY;BYDAY=WE;COUNT=3") */
  repeats?: string;
  /** How many times it repeats (COUNT) */
  times?: number;
  /** When it repeats until (UNTIL): "friday 15:00", or "friday" for an all-day event */
  until?: string;
  /** Occurrences changed on their own, by the day they replace */
  changed?: Record<string, ChangedOccurrence>;
  /** Occurrences deleted from the series, by their day */
  deleted?: Day[];
  /** Email address of the organizer who invited the attendees */
  organizer?: string;
  /** Email addresses of the invited attendees */
  attendees?: string[];
}

/** A changed occurrence to add: what differs from the series */
interface ChangedOccurrence {
  /** The day it moved to */
  on?: Day;
  at?: Time;
  title?: string;
}

/**
 * What a stored event is checked against, in the DSL's words, compared as
 * toMatchObject() does: only the given properties count, and a property
 * given as undefined must be missing. Asymmetric matchers work for values,
 * e.g. `until: expect.anything()`. Except: `changed` and `deleted` list all
 * the changed and deleted occurrences, not some of them.
 */
export interface ExpectedEvent extends ExpectedOccurrence {
  /** The time zone the start is stored in, e.g. "Europe/Berlin" */
  timeZone?: unknown;
  /**
   * Every day from the first to the last day given ("monday–friday"): a daily
   * series that ends after a COUNT or at an UNTIL, with nothing else in its rule
   */
  daily?: Days;
  /**
   * "daily", "weekly", …; undefined for a single event. A rule with more
   * than FREQ, COUNT and UNTIL shows as its other parts
   * ("FREQ=WEEKLY;BYDAY=WE"), so "weekly" does not match it.
   */
  repeats?: unknown;
  /** How many times it repeats (COUNT) */
  times?: unknown;
  /** When it repeats until (UNTIL): "friday 15:00", or "friday" for a whole day */
  until?: unknown;
  /** The stored RRULE value, for what the other properties do not say */
  rrule?: unknown;
  /** All deleted occurrences: "tuesday 14:00", or "tuesday" for any time on it */
  deleted?: string[];
  /** All changed occurrences, by the occurrence they replace ("thursday 14:00", or "thursday") */
  changed?: Record<string, ExpectedOccurrence>;
}

/** What an event or a changed occurrence is checked against */
interface ExpectedOccurrence {
  title?: unknown;
  /** The day it takes place on */
  on?: Day;
  /** "14:00–15:00", "all day", or the start alone ("14:00") */
  at?: Time;
  /** The day it ends on, if not the day it starts on */
  ends?: Day;
  location?: unknown;
  /** E.g. expect.arrayContaining([{ email, status: "ACCEPTED" }]) */
  attendees?: unknown;
}

/**
 * The calendar server, as other clients see it: seeds the user's calendars
 * and events, and checks what the client under test stored. Independent of
 * the client under test.
 */
export class Server {
  /** Calendar names to their URL slugs */
  private readonly slugs = new Map<string, string>([["Personal", "personal"]]);

  constructor(
    private readonly caldav: CalDavClient,
    private readonly request: APIRequestContext,
    private readonly account: User,
  ) {}

  private slug(calendar = "Personal"): string {
    const slug = this.slugs.get(calendar);
    if (!slug) {
      throw new Error(`Unknown calendar "${calendar}": add it first`);
    }
    return slug;
  }

  /** Add a calendar for the user, e.g. "Work" */
  async addCalendar(name: string): Promise<void> {
    await step(`On the server, add the calendar "${name}"`, async () => {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      await this.caldav.createCalendar(slug, name);
      this.slugs.set(name, slug);
    });
  }

  /** Store an event, in "Personal" unless a calendar is given */
  async addEvent(title: string, event: NewEvent): Promise<SeededEvent> {
    const { calendar = "Personal", ...rest } = event;
    return step(
      `On the server, add "${title}": ${describeValue(rest)}${inCalendar(event)}`,
      async () => {
        const ics = vevent(eventData(title, withoutDaily(event)));
        const uid = await this.caldav.putEvent(ics, this.slug(calendar));
        return { uid, title, calendar, view: seriesView(parseEvent(ics)) };
      },
    );
  }

  /**
   * Give the user an email address, so that the client recognizes them among
   * the attendees of an invitation. Returns the address.
   */
  async setMyEmailAddress(): Promise<string> {
    const email = `${this.account.userId}@example.com`;
    await step(`On the server, set my email address to ${email}`, () =>
      setEmail(this.request, this.account, email),
    );
    return email;
  }

  /** The CalDAV path of a seeded event, as the calendar's addresses refer to it */
  objectPath(event: SeededEvent): string {
    return this.caldav.objectPath(event.uid, this.slug(event.calendar));
  }

  /** The server stores exactly one event with this title, and it is as expected */
  async has(
    title: string,
    expected: ExpectedEvent,
    where: InCalendar = {},
  ): Promise<void> {
    const details = describeValue(expected);
    await check(
      `Server has one "${title}"${inCalendar(where)}${details ? `: ${details}` : ""}`,
      async () => {
        const stored = await this.caldav.findEvents(
          title,
          this.slug(where.calendar),
        );
        expect(
          stored,
          `exactly one event "${title}" in ${where.calendar ?? "Personal"}`,
        ).toHaveLength(1);
        const view = seriesView(parseEvent(stored[0]));
        expect(view).toMatchObject(expectation(expected, view));
      },
    );
  }

  /**
   * The server still stores an added event as it was added, except for what is
   * given (as in has(), whose `changed` and `deleted` replace the added ones),
   * and no other event has its title
   */
  async hasAsAdded(
    event: SeededEvent,
    except: ExpectedEvent = {},
  ): Promise<void> {
    const title = except.title ?? event.title;
    if (typeof title !== "string") throw new Error("Give the title as text");
    const details = describeValue(except);
    await check(
      `Server has one "${title}"${inCalendar(event)} as added${details ? `, except: ${details}` : ""}`,
      async () => {
        const slug = this.slug(event.calendar);
        const view = seriesView(
          parseEvent(await this.caldav.getEvent(event.uid, slug)),
        );
        expect(view).toMatchObject({
          ...seedExpectation(event.view, except),
          ...expectation(except, view),
        });
        expect(
          await this.caldav.findEvents(title, slug),
          `exactly one event "${title}" in ${event.calendar}`,
        ).toHaveLength(1);
      },
    );
  }

  /** The server stores no event with this title */
  async hasNo(title: string, where: InCalendar = {}): Promise<void> {
    await check(`Server has no "${title}"${inCalendar(where)}`, async () => {
      const stored = await this.caldav.findEvents(
        title,
        this.slug(where.calendar),
      );
      expect(stored, `events "${title}"`).toHaveLength(0);
    });
  }

  /** The calendar holds no events at all */
  async hasNoEvents(where: InCalendar = {}): Promise<void> {
    await check(`Server has no events${inCalendar(where)}`, async () => {
      const stored = await this.caldav.listEvents(this.slug(where.calendar));
      expect(stored).toHaveLength(0);
    });
  }
}

/** ' in "Work"', or nothing for "Personal" */
function inCalendar(where: InCalendar): string {
  return where.calendar && where.calendar !== "Personal"
    ? ` in "${where.calendar}"`
    : "";
}

/** An event to add, with `daily` spelled out as on, repeats and times */
function withoutDaily(event: NewEvent): NewEvent & { on: Day } {
  const { daily, ...rest } = event;
  if (daily === undefined) {
    if (rest.on === undefined) throw new Error("Give the day: on or daily");
    return { ...rest, on: rest.on };
  }
  if (rest.on ?? rest.repeats ?? rest.times ?? rest.until) {
    throw new Error("daily says on, repeats and times: give no other");
  }
  const dates = datesOf(daily);
  return { ...rest, on: dates[0], repeats: "daily", times: dates.length };
}

/** The series' properties that daily sums up */
const SERIES_KEYS = ["on", "repeats", "times", "until", "daily"] as const;

/**
 * What an added event is still expected to be: as stored when it was added,
 * without the rule's exact text (repeats, times and until say what counts).
 * Exceptions that say when the series repeats replace all of that.
 */
function seedExpectation(
  seed: SeriesView,
  except: ExpectedEvent,
): Record<string, unknown> {
  const expected: Record<string, unknown> = { ...seed };
  delete expected.rrule;
  if (SERIES_KEYS.some((key) => key in except)) {
    for (const key of SERIES_KEYS) delete expected[key];
  }
  return expected;
}

/** The event in the driver's terms */
function eventData(title: string, event: NewEvent & { on: Day }): EventData {
  const times = timesOf(event.at);
  const date = dateOf(event.on);
  const base = {
    summary: title,
    date,
    rrule: rrule(event),
    deletedOccurrences: event.deleted?.map(dateOf),
    organizer: event.organizer,
    attendees: event.attendees,
  };
  if ("allDay" in times) {
    if (event.changed) throw new Error("No changed occurrences all day");
    return { ...base, allDay: true };
  }
  if (!times.to) throw new Error(`An event needs an end: ${event.at}`);
  const { from, to } = times;
  const exceptions = Object.entries(event.changed ?? {}).map(
    ([occurrence, change]): ExceptionData => {
      const changedTimes = change.at ? timesOf(change.at) : times;
      if ("allDay" in changedTimes || !changedTimes.to) {
        throw new Error(`A changed occurrence needs a start and an end`);
      }
      return {
        occurrence: momentOf(occurrence).date,
        date: change.on && dateOf(change.on),
        from: changedTimes.from,
        to: changedTimes.to,
        summary: change.title,
      };
    },
  );
  return { ...base, from, to, exceptions };
}

/** The RRULE value of an event to add */
function rrule(event: NewEvent): string | undefined {
  if (!event.repeats) return undefined;
  if (event.repeats.includes("FREQ=")) return event.repeats;
  const parts = [`FREQ=${event.repeats.toUpperCase()}`];
  if (event.times !== undefined) parts.push(`COUNT=${event.times}`);
  if (event.until !== undefined) {
    const { date, time } = momentOf(event.until);
    parts.push(`UNTIL=${time ? icalUtc(date, time) : icalDate(date)}`);
  }
  return parts.join(";");
}

/** A stored event in the DSL's words, as ExpectedEvent describes them */
interface SeriesView extends OccurrenceView {
  timeZone?: string;
  /** "YYYY-MM-DD–YYYY-MM-DD" for a daily series with a COUNT or an UNTIL and nothing else */
  daily?: string;
  repeats?: string;
  times?: number;
  until?: string;
  rrule?: string;
  /** "YYYY-MM-DD HH:MM", or "YYYY-MM-DD" for a whole day; sorted */
  deleted: string[];
  /** Sorted by the occurrence they replace */
  changed: (OccurrenceView & { occurrence: string })[];
}

interface OccurrenceView {
  title: string;
  /** YYYY-MM-DD */
  on: string;
  /** "14:00–15:00", "all day" */
  at: string;
  /** YYYY-MM-DD, if not the day it starts on */
  ends?: string;
  location?: string;
  attendees: { email: string; status: string }[];
}

/** "YYYY-MM-DD HH:MM", or the date alone */
const momentText = (moment: StoredMoment) =>
  moment.time ? `${moment.date} ${moment.time}` : moment.date;

function occurrenceView(
  event: StoredEvent | StoredEvent["exceptions"][number],
): OccurrenceView {
  const allDay = event.from === undefined;
  return {
    title: event.summary,
    on: event.date,
    at: allDay
      ? "all day"
      : event.to
        ? `${event.from}–${event.to}`
        : event.from!,
    ends:
      !allDay && event.endDate !== undefined && event.endDate !== event.date
        ? event.endDate
        : undefined,
    location: event.location,
    attendees: event.attendees,
  };
}

/** FREQ in words, or the rule without COUNT and UNTIL if it says more */
function repeatsText(rrule: string | undefined): string | undefined {
  if (!rrule) return undefined;
  const parts = rrule
    .split(";")
    .filter((part) => part && !/^(COUNT|UNTIL)=/.test(part));
  return parts.length === 1 && parts[0].startsWith("FREQ=")
    ? parts[0].slice("FREQ=".length).toLowerCase()
    : parts.join(";");
}

function seriesView(event: StoredEvent): SeriesView {
  const rule = Object.fromEntries(
    (event.rrule ?? "")
      .split(";")
      .filter(Boolean)
      .map((part) => part.split("=") as [string, string]),
  );
  return {
    ...occurrenceView(event),
    timeZone: event.timeZone,
    daily: dailyText(event, rule),
    repeats: repeatsText(event.rrule),
    times: rule.COUNT === undefined ? undefined : Number(rule.COUNT),
    until: rule.UNTIL === undefined ? undefined : untilText(rule.UNTIL),
    rrule: event.rrule,
    deleted: event.deletedOccurrences.map(momentText).sort(),
    changed: event.exceptions.map((exception) => ({
      occurrence: momentText(exception.occurrence),
      ...occurrenceView(exception),
    })),
  };
}

/**
 * The days of a daily series with a COUNT or an UNTIL and nothing else, as
 * "YYYY-MM-DD–YYYY-MM-DD": from its first to its last occurrence
 */
function dailyText(
  event: StoredEvent,
  rule: Record<string, string>,
): string | undefined {
  if (repeatsText(event.rrule) !== "daily") return undefined;
  if (rule.COUNT !== undefined && rule.UNTIL === undefined) {
    return `${event.date}–${addDays(event.date, Number(rule.COUNT) - 1)}`;
  }
  if (rule.UNTIL !== undefined && rule.COUNT === undefined) {
    // The last occurrence starts at or before UNTIL
    const [date, time] = untilText(rule.UNTIL).split(" ");
    const last =
      time === undefined || event.from === undefined || time >= event.from
        ? date
        : addDays(date, -1);
    return `${event.date}–${last}`;
  }
  return undefined;
}

/** An UNTIL value in the browser's time zone: "YYYY-MM-DD HH:MM", or a date */
function untilText(until: string): string {
  const match = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})Z?)?$/.exec(
    until,
  );
  if (!match) return until;
  const [, year, month, day, hours, minutes, seconds] = match;
  if (hours === undefined) return `${year}-${month}-${day}`;
  return momentText(
    epochToBrowserTime(
      Date.UTC(+year, +month - 1, +day, +hours, +minutes, +seconds),
    ),
  );
}

/** "YYYY-MM-DD HH:MM" or "YYYY-MM-DD" of a moment in the DSL's words */
function momentKey(moment: string): string {
  const { date, time } = momentOf(moment);
  return time ? `${date} ${time}` : date;
}

/** Whether a stored moment ("YYYY-MM-DD HH:MM") is the expected one, which may leave out the time */
const sameMoment = (stored: string, expected: string) =>
  stored === expected || stored.startsWith(`${expected} `);

/** What toMatchObject() compares a stored event's view with */
function expectation(
  expected: ExpectedEvent,
  view: SeriesView,
): Record<string, unknown> {
  const { deleted, changed, until, daily, ...rest } = expected;
  const result: Record<string, unknown> = occurrenceExpectation(rest);
  if (daily !== undefined) {
    const dates = datesOf(daily);
    result.daily = `${dates[0]}–${dates[dates.length - 1]}`;
  }
  if (until !== undefined) {
    result.until = typeof until === "string" ? momentKey(until) : until;
  }
  if (deleted !== undefined) {
    // The stored moment where the expected one leaves out the time
    result.deleted = deleted
      .map(momentKey)
      .map((key) => view.deleted.find((d) => sameMoment(d, key)) ?? key)
      .sort();
  }
  if (changed !== undefined) {
    result.changed = Object.entries(changed)
      .map(([occurrence, change]) => {
        const key = momentKey(occurrence);
        return {
          occurrence:
            view.changed.find((c) => sameMoment(c.occurrence, key))
              ?.occurrence ?? key,
          ...occurrenceExpectation(change),
        };
      })
      .sort((a, b) => a.occurrence.localeCompare(b.occurrence));
  }
  return result;
}

function occurrenceExpectation(
  expected: ExpectedOccurrence,
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...expected };
  if (expected.on !== undefined) result.on = dateOf(expected.on);
  if (expected.ends !== undefined) result.ends = dateOf(expected.ends);
  if (expected.at !== undefined) {
    const times = timesOf(expected.at);
    result.at =
      "allDay" in times
        ? "all day"
        : times.to
          ? `${times.from}–${times.to}`
          : // The start alone matches any end
            expect.stringMatching(new RegExp(`^${times.from}(–|$)`));
  }
  return result;
}
