import { expect } from "@playwright/test";
import { longDate, unixTime } from "../../support/dates.ts";
import type { CalendarPage } from "../pages/CalendarPage.ts";
import { twelveHourTime } from "../pages/EventPopover.ts";
import { FullEditor } from "./full-editor.ts";
import { Popover } from "./popover.ts";
import type { SeededEvent, Server } from "./server.ts";
import { day, on, uiStep } from "./step.ts";

/** When an event is shown in the grid: start and end, or the whole day */
export type GridTime =
  | {
      /** HH:MM (24 hours) in the browser's time zone */
      from: string;
      /** HH:MM (24 hours) in the browser's time zone */
      to: string;
    }
  | { allDay: true };

/**
 * The calendar app as the user sees it: the week view with its grid of
 * events, from which events are opened, created and moved. Dates are
 * YYYY-MM-DD, times HH:MM (24 hours) in the browser's time zone.
 */
export class CalendarApp {
  constructor(
    private readonly ui: CalendarPage,
    private readonly server: Server,
  ) {}

  /** Show the week of a date in the week view */
  async openWeek(date: string): Promise<void> {
    await uiStep(this.ui.page, `Open the week of ${day(date)}`, () =>
      this.ui.goto("timeGridWeek", date),
    );
  }

  /**
   * Turn the simple editor (the popover) off, as in the calendar settings:
   * events then open in the full editor. Applies from the next openWeek().
   */
  async turnOffSimpleEditor(): Promise<void> {
    await uiStep(
      this.ui.page,
      "Turn off the simple editor in the settings",
      () => this.ui.setSimpleEditor(false),
    );
  }

  /** Press the browser's Back button */
  async back(): Promise<void> {
    await uiStep(this.ui.page, "Press the browser's Back button", () =>
      this.ui.back(),
    );
  }

  /** Press the Escape key */
  async pressEscape(): Promise<void> {
    await uiStep(this.ui.page, "Press Escape", () =>
      this.ui.page.keyboard.press("Escape"),
    );
  }

  // Opening and creating events

  /** Click an event in the grid (an occurrence by its date): the popover opens */
  async openEvent(title: string, date?: string): Promise<Popover> {
    return uiStep(
      this.ui.page,
      `Click "${title}"${on(date)} in the grid`,
      async () => new Popover(await this.ui.openEvent(title, date)),
    );
  }

  /** With the simple editor turned off: click an event, and the full editor opens */
  async openEventInFullEditor(
    title: string,
    date?: string,
  ): Promise<FullEditor> {
    return uiStep(
      this.ui.page,
      `Click "${title}"${on(date)} in the grid, opening the full editor`,
      async () =>
        new FullEditor(await this.ui.openEventInFullEditor(title, date)),
    );
  }

  /** Open a link to an occurrence (by its start) in the full editor */
  async openLinkToOccurrence(
    event: SeededEvent,
    date: string,
    time: string,
  ): Promise<FullEditor> {
    return uiStep(
      this.ui.page,
      `Open the link to the occurrence${on(date)} at ${time}`,
      async () =>
        new FullEditor(
          await this.ui.gotoFullEditor(
            "timeGridWeek",
            date,
            this.server.objectPath(event),
            unixTime(date, time),
          ),
        ),
    );
  }

  /** Click an empty half hour of the shown week to create an event there: the popover opens */
  async createEventAt(date: string, time: string): Promise<Popover> {
    return uiStep(
      this.ui.page,
      `Click the empty grid${on(date)} at ${time}`,
      async () => new Popover(await this.ui.clickTimeSlot(date, time)),
    );
  }

  /** Drag an event (an occurrence by its date) so that it starts at another date and time */
  async dragEvent(
    title: string,
    date: string,
    toDate: string,
    toTime: string,
  ): Promise<void> {
    await uiStep(
      this.ui.page,
      `Drag "${title}"${on(date)} to ${day(toDate)} at ${toTime}`,
      () => this.ui.dragEvent(this.ui.event(title, date), toDate, toTime),
    );
  }

  /** Drag the lower edge of an event (an occurrence by its date) to change its end */
  async resizeEvent(
    title: string,
    date: string,
    toTime: string,
  ): Promise<void> {
    await uiStep(
      this.ui.page,
      `Drag the lower edge of "${title}"${on(date)} to ${toTime}`,
      () => this.ui.resizeEvent(this.ui.event(title, date), toTime),
    );
  }

  // The grid

  /** The grid shows an event with this title (on this date, at this time) */
  async expectEvent(
    title: string,
    date?: string,
    time?: GridTime,
  ): Promise<void> {
    const when =
      time === undefined
        ? ""
        : "allDay" in time
          ? ", all day"
          : `, ${time.from}–${time.to}`;
    await uiStep(
      this.ui.page,
      `Expect the grid to show "${title}"${on(date)}${when}`,
      async () => {
        const event = this.ui.event(title, date);
        if (date === undefined || time === undefined) {
          await expect(event).toBeVisible();
          return;
        }
        await expect(event).toHaveAccessibleName(
          "allDay" in time
            ? `${title}, All day: ${longDate(date)}`
            : `${title}, ${longDate(date)} at ${twelveHourTime(time.from)} to ${twelveHourTime(time.to)}`,
        );
      },
    );
  }

  /** The grid shows the event with this title this many times (on this date) */
  async expectEventCount(
    title: string,
    count: number,
    date?: string,
  ): Promise<void> {
    await uiStep(
      this.ui.page,
      `Expect the grid to show "${title}" ${count === 1 ? "once" : `${count} times`}${on(date)}`,
      () => expect(this.ui.event(title, date)).toHaveCount(count),
    );
  }

  /** The grid shows no event with this title (on this date) */
  async expectNoEvent(title: string, date?: string): Promise<void> {
    await uiStep(
      this.ui.page,
      `Expect the grid to show no "${title}"${on(date)}`,
      () => expect(this.ui.event(title, date)).toHaveCount(0),
    );
  }
}
