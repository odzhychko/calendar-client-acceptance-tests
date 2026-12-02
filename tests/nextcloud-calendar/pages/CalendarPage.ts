import type { Locator, Page } from "@playwright/test";
import { addDays, weeksBetween } from "../../support/dates.ts";
import { EventEditor } from "./EventEditor.ts";
import { EventPopover } from "./EventPopover.ts";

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
   * An event (or occurrence) shown in the grid, by its exact title. Its
   * accessible name is "<title>, <long date> at <start> to <end>".
   */
  event(title: string): Locator {
    return this.grid.locator(
      `.fc-event[aria-label^="${title.replace(/["\\]/g, "\\$&")}, "]`,
    );
  }

  /**
   * Click an empty slot of a time grid view to create an event there.
   * Returns the popover for the new event.
   *
   * @param date YYYY-MM-DD, must be in the displayed range
   * @param time HH:MM in the browser's time zone, on a half hour
   */
  async clickTimeSlot(date: string, time: string): Promise<EventPopover> {
    const column = await this.grid
      .locator(`.fc-timegrid-col[data-date="${date}"]`)
      .boundingBox();
    const slot = await this.grid
      .locator(`.fc-timegrid-slot-lane[data-time="${time}:00"]`)
      .boundingBox();
    if (!column || !slot) {
      throw new Error(`No time slot ${date} ${time} in the displayed view`);
    }
    await this.page.mouse.click(
      column.x + column.width / 2,
      slot.y + slot.height / 2,
    );
    const popover = new EventPopover(this.page);
    await popover.root.waitFor();
    return popover;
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

  /** With the simple editor turned off: click an event and return the full editor that opens */
  async openEventInFullEditor(title: string): Promise<EventEditor> {
    await this.event(title).click();
    const editor = new EventEditor(this.page);
    await editor.root.waitFor();
    return editor;
  }

  /** Click an event in the grid and return the popover that opens for it */
  async openEvent(title: string): Promise<EventPopover> {
    await this.event(title).click();
    const popover = new EventPopover(this.page);
    await popover.root.waitFor();
    return popover;
  }
}
