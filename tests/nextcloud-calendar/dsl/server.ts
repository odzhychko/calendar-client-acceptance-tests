import { expect, type APIRequestContext } from "@playwright/test";
import type { CalDavClient } from "../../support/caldav.ts";
import {
  parseEvent,
  vevent,
  type EventData,
  type StoredEvent,
} from "../../support/ical.ts";
import { setEmail, type User } from "../../support/nextcloud.ts";
import { day, describeValue, step } from "./step.ts";

/** An event added with Server.addEvent(), to refer to it later, e.g. in a link */
export interface SeededEvent {
  uid: string;
  /** The calendar's name, e.g. "Personal" */
  calendar: string;
}

/** Where to look: a calendar by its name; "Personal" if not given */
interface InCalendar {
  calendar?: string;
}

/**
 * The calendar server, as other clients see it: seeds the user's calendars
 * and events, and reads back what the client under test stored. Independent
 * of the client under test.
 */
export class Server {
  /** Calendar names to their URL slugs */
  private readonly slugs = new Map<string, string>([["Personal", "personal"]]);

  constructor(
    private readonly caldav: CalDavClient,
    private readonly request: APIRequestContext,
    private readonly user: User,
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

  /**
   * Store an event, in "Personal" unless a calendar is given. Times are
   * wall-clock times in the browser's time zone.
   */
  async addEvent(event: EventData & InCalendar): Promise<SeededEvent> {
    const calendar = event.calendar ?? "Personal";
    return step(
      `On the server, add ${describeEvent(event)}${inCalendar(event)}`,
      async () => {
        const uid = await this.caldav.putEvent(
          vevent(event),
          this.slug(calendar),
        );
        return { uid, calendar };
      },
    );
  }

  /**
   * Give the user an email address, so that the client recognizes them among
   * the attendees of an invitation. Returns the address.
   */
  async setMyEmailAddress(): Promise<string> {
    const email = `${this.user.userId}@example.com`;
    await step(`On the server, set my email address to ${email}`, () =>
      setEmail(this.request, this.user, email),
    );
    return email;
  }

  /**
   * The server stores exactly one event with this title, and it has these
   * properties (others may differ), as toMatchObject() compares them
   */
  async expectEvent(
    title: string,
    expected: Partial<StoredEvent> | Record<string, unknown>,
    where: InCalendar = {},
  ): Promise<void> {
    const details = describeValue(expected);
    await step(
      `Expect the server to store one "${title}"${inCalendar(where)}${details ? `: ${details}` : ""}`,
      async () => {
        expect(await this.only(title, where)).toMatchObject(expected);
      },
    );
  }

  /** The server stores no event with this title */
  async expectNoEvent(title: string, where: InCalendar = {}): Promise<void> {
    await step(
      `Expect the server to store no event "${title}"${inCalendar(where)}`,
      async () => {
        const stored = await this.caldav.findEvents(
          title,
          this.slug(where.calendar),
        );
        expect(stored, `events "${title}"`).toHaveLength(0);
      },
    );
  }

  /** The calendar holds this many events, whatever their titles */
  async expectEventCount(count: number, where: InCalendar = {}): Promise<void> {
    await step(
      `Expect the server to store ${count} event${count === 1 ? "" : "s"}${inCalendar(where)}`,
      async () => {
        const stored = await this.caldav.listEvents(this.slug(where.calendar));
        expect(stored).toHaveLength(count);
      },
    );
  }

  private async only(title: string, where: InCalendar): Promise<StoredEvent> {
    const stored = await this.caldav.findEvents(
      title,
      this.slug(where.calendar),
    );
    expect(
      stored,
      `exactly one event "${title}" in ${where.calendar ?? "Personal"}`,
    ).toHaveLength(1);
    return parseEvent(stored[0]);
  }

  /** The CalDAV path of a seeded event, as the calendar's addresses refer to it */
  objectPath(event: SeededEvent): string {
    return this.caldav.objectPath(event.uid, this.slug(event.calendar));
  }
}

/** ' in "Work"', or nothing for "Personal" */
function inCalendar(where: InCalendar): string {
  return where.calendar && where.calendar !== "Personal"
    ? ` in "${where.calendar}"`
    : "";
}

/** e.g. '"Team sync": Mon Dec 21, 10:00–11:00, rrule "FREQ=DAILY;COUNT=5"' */
function describeEvent(event: EventData & InCalendar): string {
  const when = event.allDay
    ? `${day(event.date)}, all day`
    : `${day(event.date)}, ${event.from}–${event.to}`;
  // The rest, in the order of the spec
  const shown = new Set([
    "summary",
    "date",
    "from",
    "to",
    "allDay",
    "calendar",
    "uid",
  ]);
  const details = describeValue(
    Object.fromEntries(
      Object.entries(event).filter(([key]) => !shown.has(key)),
    ),
  );
  return `"${event.summary}": ${when}${details ? `, ${details}` : ""}`;
}
