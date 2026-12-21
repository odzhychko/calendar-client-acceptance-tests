import type { Locator, Page } from "@playwright/test";
import { addDays, longDate, weeksBetween } from "../../support/dates.ts";
import { EventEditor } from "./EventEditor.ts";
import { EventPopover } from "./EventPopover.ts";

/** An event as the grid shows it, read from its accessible name (see event()) */
export interface ShownEvent {
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, 24 hours; undefined for an all-day event */
  from?: string;
  to?: string;
  /** The accessible name, where it could not be read */
  label?: string;
}

export type CalendarView =
  | "timeGridDay"
  | "timeGridWeek"
  | "dayGridMonth"
  | "multiMonthYear"
  | "listMonth";

/** The Nextcloud Calendar app's main view: navigation and the event grid */
export class CalendarPage {
  readonly grid: Locator;

  constructor(readonly page: Page) {
    this.grid = page.locator(".fc");
  }

  /**
   * Turn the simple editor (the popover) on or off for the logged-in user, as
   * Calendar settings → "Simple event editor" does. Applies from the next page load.
   */
  async setSimpleEditor(enabled: boolean): Promise<void> {
    const response = await this.page.request.post(
      "/index.php/apps/calendar/v1/config/skipPopover",
      {
        // Passes Nextcloud's CSRF check without a request token
        headers: { "OCS-APIRequest": "true" },
        data: { value: enabled ? "no" : "yes" },
      },
    );
    if (!response.ok()) {
      throw new Error(`Setting skipPopover failed: ${response.status()}`);
    }
  }

  /**
   * Open the given view at a date (YYYY-MM-DD).
   *
   * If the week view already shows another week, with no popover or editor open,
   * this clicks "Previous week" or "Next week" as a user would: much faster than
   * loading the app again. Otherwise it loads the page, which also reloads the
   * events, e.g. when called for the week already shown.
   */
  async goto(view: CalendarView, date: string): Promise<void> {
    const shown = this.shownWeekView();
    const weeks = shown ? weeksBetween(shown, date) : 0;
    if (
      view === "timeGridWeek" &&
      shown &&
      weeks !== 0 &&
      Math.abs(weeks) <= 4
    ) {
      const button = this.page.getByRole("button", {
        name: weeks > 0 ? "Next week" : "Previous week",
      });
      for (let week = 1; week <= Math.abs(weeks); week++) {
        await button.click();
        const day = addDays(shown, 7 * week * Math.sign(weeks));
        await this.grid
          .locator(`.fc-timegrid-col[data-date="${day}"]`)
          .waitFor();
      }
      return;
    }
    await this.page.goto(`/index.php/apps/calendar/${view}/${date}`);
    await this.grid.waitFor();
  }

  /** The date in the address while the week view is shown with nothing open, else undefined */
  private shownWeekView(): string | undefined {
    const match =
      /\/apps\/calendar\/timeGridWeek\/(\d{4}-\d{2}-\d{2})\/?(?:[?#]|$)/.exec(
        this.page.url(),
      );
    return match?.[1];
  }

  /** Press the browser's Back button */
  async back(): Promise<void> {
    await this.page.goBack();
  }

  /**
   * An event (or occurrence) shown in the grid, by its exact title, and by its
   * date (YYYY-MM-DD) to pick one occurrence of a series. Its accessible name
   * is "<title>, <long date> at <start> to <end>", or "<title>, All day: <long date>".
   */
  event(title: string, date?: string): Locator {
    const quote = (text: string) => text.replace(/["\\]/g, "\\$&");
    const onDate = date ? `[aria-label*=" ${quote(longDate(date))}"]` : "";
    return this.grid.locator(
      `.fc-event[aria-label^="${quote(title)}, "]${onDate}`,
    );
  }

  /** All events the grid shows, in no particular order */
  async shownEvents(): Promise<ShownEvent[]> {
    const labels = await this.grid
      .locator(".fc-event[aria-label]")
      .evaluateAll((events) =>
        events.map((event) => event.getAttribute("aria-label") ?? ""),
      );
    return labels.map(shownEvent);
  }

  /**
   * Click an empty slot of a time grid view to create an event there.
   * Returns the popover for the new event.
   *
   * @param date YYYY-MM-DD, must be in the displayed range
   * @param time HH:MM in the browser's time zone, on a half hour
   */
  async clickTimeSlot(date: string, time: string): Promise<EventPopover> {
    const slot = await this.slotCenter(date, time);
    await this.page.mouse.click(slot.x, slot.y);
    const popover = new EventPopover(this.page);
    await popover.root.waitFor();
    return popover;
  }

  /**
   * Drag an event (see event()) in a time grid view so that it starts at another date and time;
   * waits until the client has saved it
   *
   * @param date YYYY-MM-DD, must be in the displayed range
   * @param time HH:MM in the browser's time zone, on a half hour
   */
  async dragEvent(event: Locator, date: string, time: string): Promise<void> {
    const box = await event.boundingBox();
    if (!box) {
      throw new Error(`${event.toString()} is not shown`);
    }
    // Grabbed in its first half hour, the event starts where that lands
    const target = await this.slotCenter(date, time);
    await this.savedAfter(() =>
      this.drag(
        { x: box.x + box.width / 2, y: box.y + 5 },
        { x: target.x, y: target.y },
      ),
    );
  }

  /**
   * Drag the lower edge of an event (see event()) in a time grid view to change its end;
   * waits until the client has saved it
   *
   * @param time new end, HH:MM in the browser's time zone, on a half hour
   */
  async resizeEvent(event: Locator, time: string): Promise<void> {
    const box = await event.boundingBox();
    if (!box) {
      throw new Error(`${event.toString()} is not shown`);
    }
    // The end snaps to the end of the half hour the edge is dropped in
    const [hours = 0, minutes = 0] = time.split(":").map(Number);
    const before = hours * 60 + minutes - 30;
    const lastSlot = `${String(Math.floor(before / 60)).padStart(2, "0")}:${String(before % 60).padStart(2, "0")}`;
    const center = box.x + box.width / 2;
    const target = await this.slotCenter(
      await this.columnDateAt(center),
      lastSlot,
    );
    await this.savedAfter(() =>
      this.drag(
        { x: center, y: box.y + box.height - 2 },
        { x: center, y: target.y },
      ),
    );
  }

  /**
   * Run a grid interaction that saves the event, and wait until the server has
   * answered: the client re-renders the event then, and a step started earlier
   * can miss it or click it while it is replaced.
   */
  private async savedAfter(action: () => Promise<void>): Promise<void> {
    const saved = this.page.waitForResponse(
      (response) =>
        response.request().method() === "PUT" &&
        response.url().includes("/remote.php/dav/calendars/"),
    );
    await action();
    await saved;
  }

  /** The middle of a half-hour slot in a time grid view */
  private async slotCenter(
    date: string,
    time: string,
  ): Promise<{ x: number; y: number }> {
    const column = await this.grid
      .locator(`.fc-timegrid-col[data-date="${date}"]`)
      .boundingBox();
    const slot = await this.grid
      .locator(`.fc-timegrid-slot-lane[data-time="${time}:00"]`)
      .boundingBox();
    if (!column || !slot) {
      throw new Error(`No time slot ${date} ${time} in the displayed view`);
    }
    return {
      x: column.x + column.width / 2,
      y: slot.y + slot.height / 2,
    };
  }

  /** The date of the time grid column at a horizontal position */
  private async columnDateAt(x: number): Promise<string> {
    for (const column of await this.grid.locator(".fc-timegrid-col").all()) {
      const box = await column.boundingBox();
      if (box && x >= box.x && x < box.x + box.width) {
        return (await column.getAttribute("data-date")) ?? "";
      }
    }
    throw new Error(`No time grid column at x=${x}`);
  }

  /** Press, move and release the mouse as a user drags */
  private async drag(
    from: { x: number; y: number },
    to: { x: number; y: number },
  ): Promise<void> {
    await this.page.mouse.move(from.x, from.y);
    await this.page.mouse.down();
    // FullCalendar starts dragging only after the pointer moved a little
    await this.page.mouse.move(from.x + 5, from.y + 10, { steps: 5 });
    await this.page.mouse.move(to.x, to.y, { steps: 15 });
    await this.page.mouse.up();
  }

  /**
   * Open an occurrence in the full editor through its address, as a direct link does
   *
   * @param objectPath the event's CalDAV path
   * @param occurrence the occurrence's start, in seconds since the epoch
   */
  async gotoFullEditor(
    view: CalendarView,
    date: string,
    objectPath: string,
    occurrence: number,
  ): Promise<EventEditor> {
    const objectId = Buffer.from(objectPath).toString("base64");
    await this.page.goto(
      `/index.php/apps/calendar/${view}/${date}/edit/full/${objectId}/${occurrence}`,
    );
    const editor = new EventEditor(this.page);
    await editor.root.waitFor();
    return editor;
  }

  /** With the simple editor turned off: click an event (on a date, see event()) and return the full editor that opens */
  async openEventInFullEditor(
    title: string,
    date?: string,
  ): Promise<EventEditor> {
    await this.event(title, date).click();
    const editor = new EventEditor(this.page);
    await editor.root.waitFor();
    return editor;
  }

  /** Click an event in the grid (on a date, see event()) and return the popover that opens for it */
  async openEvent(title: string, date?: string): Promise<EventPopover> {
    await this.event(title, date).click();
    const popover = new EventPopover(this.page);
    await popover.root.waitFor();
    return popover;
  }
}

/** "Wednesday, December 23, 2026" → "2026-12-23" */
function isoDate(date: string): string | undefined {
  const epoch = Date.parse(`${date.replace(/^\w+, /, "")} 12:00 UTC`);
  return Number.isNaN(epoch)
    ? undefined
    : new Date(epoch).toISOString().slice(0, 10);
}

/** "4:00 PM" → "16:00" */
function twentyFourHourTime(time: string): string | undefined {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/.exec(time.trim());
  if (!match) return undefined;
  const hours = (Number(match[1]) % 12) + (match[3] === "PM" ? 12 : 0);
  return `${String(hours).padStart(2, "0")}:${match[2]}`;
}

/** An event's accessible name: "<title>, <long date> at <start> to <end>" or "<title>, All day: <long date>" */
function shownEvent(label: string): ShownEvent {
  const allDay = /^(.*), All day: (\w+, \w+ \d+, \d{4})$/.exec(label);
  if (allDay) {
    const date = isoDate(allDay[2]);
    if (date) return { title: allDay[1], date };
  }
  const timed = /^(.*), (\w+, \w+ \d+, \d{4}) at (.+) to (.+)$/.exec(label);
  if (timed) {
    const date = isoDate(timed[2]);
    const from = twentyFourHourTime(timed[3]);
    const to = twentyFourHourTime(timed[4]);
    if (date && from && to) return { title: timed[1], date, from, to };
  }
  return { title: label, date: "", label };
}
