import { expect } from "@playwright/test";
import { longDate, unixTime } from "../../support/dates.ts";
import type { CalendarPage, ShownEvent } from "../pages/CalendarPage.ts";
import { twelveHourTime } from "../pages/EventPopover.ts";
import { FullEditor } from "./full-editor.ts";
import type { SeededEvent, Server } from "./server.ts";
import { editLabel, Popover } from "./popover.ts";
import { act, check, day, dayText, on } from "./step.ts";
import {
  dateOf,
  datesOf,
  driverMode,
  isRange,
  timesOf,
  type Day,
  type Days,
  type EditMode,
  type Time,
} from "./words.ts";

/**
 * The user of the calendar app, and what they see: the week view with its
 * grid of events, from which events are opened, created and moved. Days are
 * weekdays of this week ("wednesday") or dates; times are "14:00–15:00" or
 * "all day", in the browser's time zone.
 */
export class CalendarUser {
  constructor(
    private readonly ui: CalendarPage,
    private readonly server: Server,
  ) {}

  private act<T>(title: string, body: () => Promise<T>): Promise<T> {
    return act(this.ui.page, title, body);
  }

  /** Show the week of a day in the week view */
  async openWeek(when: Day): Promise<void> {
    await this.act(`Open the week of ${day(when)}`, () =>
      this.ui.goto("timeGridWeek", dateOf(when)),
    );
  }

  /**
   * Turn the simple editor (the popover) off, as in the calendar settings:
   * events then open in the full editor. Applies from the next openWeek().
   */
  async turnOffSimpleEditor(): Promise<void> {
    await this.act("Turn off the simple editor in the settings", () =>
      this.ui.setSimpleEditor(false),
    );
  }

  /** Press the browser's Back button */
  async back(): Promise<void> {
    await this.act("Press the browser's Back button", () => this.ui.back());
  }

  /** Press the Escape key */
  async pressEscape(): Promise<void> {
    await this.act("Press Escape", () => this.ui.page.keyboard.press("Escape"));
  }

  // Opening and creating events

  /** Click an event in the grid (an occurrence by its day): the popover opens */
  async openEvent(title: string, when?: Day): Promise<Popover> {
    return this.act(
      `Click "${title}"${on(when)} in the grid`,
      async () =>
        new Popover(await this.ui.openEvent(title, when && dateOf(when))),
    );
  }

  /**
   * Click an event in the grid (an occurrence by its day) and start editing it
   * in the popover: choose the edit mode from the "Edit" menu, or click "Edit"
   * when no mode is given. Waits until editing has started.
   */
  async editEvent(
    title: string,
    when?: Day,
    mode?: EditMode,
  ): Promise<Popover> {
    const edit =
      mode === undefined ? 'click "Edit"' : `choose "${editLabel(mode)}"`;
    return this.act(`Click "${title}"${on(when)} and ${edit}`, async () => {
      const ui = await this.ui.openEvent(title, when && dateOf(when));
      await ui.startEditing(mode && driverMode(mode));
      return new Popover(ui);
    });
  }

  /** With the simple editor turned off: click an event, and the full editor opens */
  async openEventInFullEditor(title: string, when?: Day): Promise<FullEditor> {
    return this.act(
      `Click "${title}"${on(when)} in the grid, opening the full editor`,
      async () =>
        new FullEditor(
          await this.ui.openEventInFullEditor(title, when && dateOf(when)),
        ),
    );
  }

  /** Open a link to an occurrence (by its start: day and HH:MM) in the full editor */
  async openLinkToOccurrence(
    event: SeededEvent,
    when: Day,
    time: string,
  ): Promise<FullEditor> {
    return this.act(
      `Open the link to the occurrence${on(when)} at ${time}`,
      async () =>
        new FullEditor(
          await this.ui.gotoFullEditor(
            "timeGridWeek",
            dateOf(when),
            this.server.objectPath(event),
            unixTime(dateOf(when), time),
          ),
        ),
    );
  }

  /** Click an empty half hour (HH:MM) of the shown week to create an event there: the popover opens */
  async createEventAt(when: Day, time: string): Promise<Popover> {
    return this.act(
      `Click the empty grid${on(when)} at ${time}`,
      async () => new Popover(await this.ui.clickTimeSlot(dateOf(when), time)),
    );
  }

  /** Drag an event (an occurrence by its day) so that it starts at another day and time (HH:MM) */
  async dragEvent(
    title: string,
    when: Day,
    toDay: Day,
    toTime: string,
  ): Promise<void> {
    await this.act(
      `Drag "${title}"${on(when)} to ${day(toDay)} at ${toTime}`,
      () =>
        this.ui.dragEvent(
          this.ui.event(title, dateOf(when)),
          dateOf(toDay),
          toTime,
        ),
    );
  }

  /** Drag the lower edge of an event (an occurrence by its day) to change its end (HH:MM) */
  async resizeEvent(title: string, when: Day, toTime: string): Promise<void> {
    await this.act(
      `Drag the lower edge of "${title}"${on(when)} to ${toTime}`,
      () => this.ui.resizeEvent(this.ui.event(title, dateOf(when)), toTime),
    );
  }

  // What the grid shows

  /** The grid shows an event with this title (on this day, at this time: "10:00–11:00" or "all day") */
  async sees(title: string, when?: Day, time?: Time): Promise<void> {
    await check(
      `User sees "${title}"${on(when)}${time === undefined ? "" : `, ${time}`}`,
      async () => {
        const event = this.ui.event(title, when && dateOf(when));
        if (when === undefined || time === undefined) {
          await expect(event).toBeVisible();
          return;
        }
        const times = timesOf(time);
        const date = longDate(dateOf(when));
        if (!("allDay" in times) && !times.to) {
          throw new Error(`Give the end too: ${time}`);
        }
        await expect(event).toHaveAccessibleName(
          "allDay" in times
            ? `${title}, All day: ${date}`
            : `${title}, ${date} at ${twelveHourTime(times.from)} to ${twelveHourTime(times.to!)}`,
        );
      },
    );
  }

  /**
   * The shown week holds exactly these events, by day: "Team sync 14:00–15:00"
   * or "Office day all day", several in a list, [] for none. Days in a row
   * ("monday–friday") hold the same events, except days also given on their
   * own; days not given hold none.
   */
  async seesWeek(week: Record<Days, string | string[]>): Promise<void> {
    const entries = Object.entries(week);
    const byDate = new Map<string, string[]>();
    // Days given on their own after days in a row, to override them
    for (const [days, events] of [
      ...entries.filter(([days]) => isRange(days)),
      ...entries.filter(([days]) => !isRange(days)),
    ]) {
      for (const date of datesOf(days)) byDate.set(date, [events].flat());
    }
    const expected = [...byDate].flatMap(([date, events]) =>
      events.map((event) => ({ date, ...weekEvent(event) })),
    );
    const described = entries.map(
      ([days, events]) =>
        `${dayText(days) ?? days} ${
          [events].flat().length === 0
            ? "nothing"
            : [events]
                .flat()
                .map((event) => {
                  const { title, from, to } = weekEvent(event);
                  return `"${title}" ${from ? `${from}–${to}` : "all day"}`;
                })
                .join(" and ")
        }`,
    );
    await check(
      entries.length === 0
        ? "User sees no events in the week"
        : `User sees the week: ${described.join("; ")}; nothing else`,
      async () => {
        await expect
          .poll(async () => shownWeek(await this.ui.shownEvents()))
          .toEqual(shownWeek(expected));
      },
    );
  }

  /** The grid shows the event with this title this many times (on this day) */
  async seesTimes(title: string, count: number, when?: Day): Promise<void> {
    await check(
      `User sees "${title}" ${count === 1 ? "once" : `${count} times`}${on(when)}`,
      () =>
        expect(this.ui.event(title, when && dateOf(when))).toHaveCount(count),
    );
  }

  /** The grid shows no event with this title (on this day) */
  async doesNotSee(title: string, when?: Day): Promise<void> {
    await check(`User does not see "${title}"${on(when)}`, () =>
      expect(this.ui.event(title, when && dateOf(when))).toHaveCount(0),
    );
  }
}

/** "Team sync 14:00–15:00" or "Office day all day" as a title with times */
function weekEvent(event: string): Omit<ShownEvent, "date"> {
  const match = /^(.+?)\s+(\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}|all day)$/.exec(
    event,
  );
  if (!match) {
    throw new Error(
      `Not an event like "Team sync 14:00–15:00" or "Office day all day": ${event}`,
    );
  }
  const times = timesOf(match[2]);
  return "allDay" in times
    ? { title: match[1] }
    : { title: match[1], from: times.from, to: times.to };
}

/** Events in the DSL's words, in the order of the week: "Wed Dec 23: "Team sync" 14:00–15:00" */
function shownWeek(events: ShownEvent[]): string[] {
  const time = (event: ShownEvent) =>
    event.from ? `${event.from}–${event.to}` : "all day";
  return events
    .map((event) => ({
      key: `${event.date} ${event.from ?? ""} ${event.title}`,
      text: event.label
        ? `(not read) ${event.label}`
        : `${day(event.date)}: "${event.title}" ${time(event)}`,
    }))
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((event) => event.text);
}
