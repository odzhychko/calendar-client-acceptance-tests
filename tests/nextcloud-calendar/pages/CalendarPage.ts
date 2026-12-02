import type { Locator, Page } from "@playwright/test";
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

  /** Open the given view at a date (YYYY-MM-DD) */
  async goto(view: CalendarView, date: string): Promise<void> {
    await this.page.goto(`/index.php/apps/calendar/${view}/${date}`);
    await this.grid.waitFor();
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

  /** Click an event in the grid and return the popover that opens for it */
  async openEvent(title: string): Promise<EventPopover> {
    await this.event(title).click();
    const popover = new EventPopover(this.page);
    await popover.root.waitFor();
    return popover;
  }
}
