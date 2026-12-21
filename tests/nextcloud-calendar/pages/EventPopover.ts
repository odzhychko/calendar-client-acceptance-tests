import { expect, type Locator, type Page } from "@playwright/test";
import { mediumDate } from "../../support/dates.ts";
import { EventEditor } from "./EventEditor.ts";

export type EditMode = "occurrence" | "future" | "series";

export const editModeLabels: Record<EditMode, string> = {
  occurrence: "Edit this occurrence",
  future: "Edit this and future occurrences",
  series: "Edit entire series",
};

/** The hint above the title while editing, per edit mode */
export const editModeHints: Record<EditMode, string> = {
  occurrence: "Changes apply to this occurrence only",
  future: "Changes apply to this and all future occurrences",
  series:
    "Changes apply to the entire series. Dates refer to the first occurrence.",
};

/** The delete entries of the actions menu, per scope; a non-recurring event has a plain "Delete" */
export const deleteLabels: Record<EditMode, string> = {
  occurrence: "Delete this occurrence",
  future: "Delete this and future occurrences",
  series: "Delete entire series",
};

/**
 * After editing starts, an editable title takes the focus with a 100 ms delay.
 * Wait for it, so that input meant for other fields does not end up in it.
 */
export async function waitForTitleFocus(title: Locator): Promise<void> {
  if (!(await title.isVisible())) {
    return;
  }
  await title.evaluate(
    (input) =>
      document.activeElement === input ||
      new Promise((resolve) => {
        input.addEventListener("focus", resolve, { once: true });
        setTimeout(resolve, 2000);
      }),
  );
}

/** "16:00" → "4:00 PM", as the en-US time fields expect */
export function twelveHourTime(time: string): string {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const suffix = hours < 12 ? "AM" : "PM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

/** The simple editor popover that opens when clicking an event in the grid */
export class EventPopover {
  readonly root: Locator;
  /** "Edit" when only one edit mode applies: starts editing directly */
  readonly editButton: Locator;
  /** "Edit" when several edit modes apply: opens the edit mode menu */
  readonly editMenuButton: Locator;
  /** The entries of the opened edit mode menu */
  readonly editModeOptions: Locator;
  /** While editing: which occurrences the changes apply to */
  readonly editModeHint: Locator;
  readonly title: Locator;
  readonly startDate: Locator;
  readonly startTime: Locator;
  /** e.g. "Change time zone (current: Europe/Berlin)": shows the time zone pickers */
  readonly timeZoneButton: Locator;
  /** The location row: text in view mode */
  readonly location: Locator;
  /** The location field while editing */
  readonly locationInput: Locator;
  /** e.g. "Weekly on Wednesday 5 times" */
  readonly recurrenceSummary: Locator;
  /** Opens the "Repeat event" dialog; only there while the recurrence can be changed */
  readonly editRecurrenceButton: Locator;
  /** Shows the event's calendar; a menu of calendars while editing */
  readonly calendarPicker: Locator;
  /** Saves a new event */
  readonly saveButton: Locator;
  /** Saves an existing event */
  readonly updateButton: Locator;
  readonly closeButton: Locator;
  /** Opens the full editor */
  readonly moreDetailsButton: Locator;
  /** The "…" menu with copy link, export, duplicate and delete */
  readonly actionsButton: Locator;
  /** The opened actions menu */
  readonly actionsMenu: Locator;
  /** The entries of the opened actions menu */
  readonly actionsMenuItems: Locator;
  /** The "Repeat event" dialog, opened with editRecurrenceButton */
  readonly recurrenceEditor: Locator;
  /** Asks before saving a recurrence that drops modified occurrences */
  readonly removeModifiedOccurrencesDialog: Locator;
  /** Asks before closing the popover with unsaved changes */
  readonly discardChangesDialog: Locator;
  /** For attendees: "Accept", "Accept entire series" or "Accept this occurrence" */
  readonly acceptButton: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByRole("dialog", { name: "Simple event editor" });
    // The recurrence's pencil is also called "Edit"
    const edit = this.root
      .locator(".event-popover__footer")
      .getByRole("button", { name: "Edit", exact: true });
    this.editButton = edit.and(
      this.root.locator("button:not([aria-haspopup])"),
    );
    this.editMenuButton = edit.and(
      this.root.locator('button[aria-haspopup="menu"]'),
    );
    // The menu is rendered outside of the dialog
    this.editModeOptions = page
      .getByRole("menu", { name: "Edit" })
      .getByRole("menuitem");
    this.editModeHint = this.root.locator(".event-popover__edit-mode");
    this.title = this.root.getByRole("textbox", { name: "Title" });
    this.startDate = this.root.getByRole("textbox", { name: "Start date" });
    this.startTime = this.root.getByRole("textbox", { name: "Start time" });
    this.timeZoneButton = this.root.getByRole("button", {
      name: /^Change time zone/,
    });
    this.location = this.root.locator(".event-popover__location-row");
    this.locationInput = this.location.getByRole("textbox", {
      name: "Location",
    });
    this.recurrenceSummary = this.root.locator(
      ".property-repeat__summary__content",
    );
    this.editRecurrenceButton = this.root
      .locator(".property-repeat")
      .getByRole("button", { name: "Edit", exact: true });
    this.calendarPicker = this.root
      .locator(".calendar-picker-header")
      .getByRole("button");
    this.saveButton = this.root.getByRole("button", {
      name: "Save",
      exact: true,
    });
    this.updateButton = this.root.getByRole("button", {
      name: "Update",
      exact: true,
    });
    this.closeButton = this.root.getByRole("button", {
      name: "Close",
      exact: true,
    });
    this.moreDetailsButton = this.root.getByRole("button", {
      name: "More details",
      exact: true,
    });
    this.actionsButton = this.root.getByRole("button", {
      name: "Actions",
      exact: true,
    });
    // The menu is rendered outside of the dialog
    this.actionsMenu = page.getByRole("menu", { name: "Actions" });
    this.actionsMenuItems = this.actionsMenu.getByRole("menuitem");
    this.recurrenceEditor = page.getByRole("dialog", { name: "Repeat event" });
    this.removeModifiedOccurrencesDialog = page.getByRole("dialog", {
      name: "Remove modified occurrences?",
    });
    this.discardChangesDialog = page.getByRole("dialog", {
      name: "Discard changes?",
    });
    this.acceptButton = this.root.getByRole("button", { name: /^Accept/ });
  }

  /** Start editing, choosing the edit mode from the menu when the event offers several */
  async startEditing(mode?: EditMode): Promise<void> {
    if (mode === undefined) {
      await this.editButton.click();
    } else {
      await this.chooseEditMode(mode);
    }
    await this.updateButton.waitFor();
    await waitForTitleFocus(this.title);
  }

  /**
   * Open the "Edit" menu, unless it is open already. Retries: a click while the
   * editor is still settling may not open it, and a second click closes it.
   */
  async openEditMenu(): Promise<void> {
    await expect(async () => {
      if (!(await this.editModeOptions.first().isVisible())) {
        await this.editMenuButton.click();
      }
      await expect(this.editModeOptions.first()).toBeVisible({ timeout: 1000 });
    }).toPass();
  }

  /** Choose an edit mode from the "Edit" menu (opened if needed), without waiting for editing to start */
  async chooseEditMode(mode: EditMode): Promise<void> {
    await this.openEditMenu();
    await this.editModeOptions
      .filter({ hasText: editModeLabels[mode] })
      .click();
  }

  /** Set the start time (HH:MM, 24 hours); the end time keeps the duration */
  async setStartTime(time: string): Promise<void> {
    await this.startTime.fill(twelveHourTime(time));
    await this.startTime.press("Enter");
  }

  /**
   * Set the start's time zone by its city, e.g. "London"; the end follows.
   * The times stay the same, in the new time zone.
   */
  async setTimeZone(city: string): Promise<void> {
    await this.timeZoneButton.click();
    // One picker for the start, one for the end
    const startTimeZone = this.root
      .getByRole("combobox", { name: "Search for time zone" })
      .first();
    await startTimeZone.click();
    await startTimeZone.pressSequentially(city);
    await this.page.getByRole("option", { name: city, exact: true }).click();
  }

  /** Set the start date (YYYY-MM-DD); the end date keeps the duration */
  async setStartDate(date: string): Promise<void> {
    await this.startDate.fill(mediumDate(date));
    await this.startDate.press("Enter");
  }

  /** Let the event repeat every day, week, month or year, on the start's weekday or date */
  async repeatEvery(
    frequency: "day" | "week" | "month" | "year",
  ): Promise<void> {
    await this.editRecurrenceButton.click();
    await this.recurrenceEditor
      .getByRole("combobox", { name: "Repeat frequency" })
      .click();
    await this.page
      .getByRole("option", { name: frequency, exact: true })
      .click();
    await this.recurrenceEditor
      .getByRole("button", { name: "Set repetition" })
      .click();
    await this.recurrenceEditor.waitFor({ state: "hidden" });
  }

  /** Let the recurrence end after a number of occurrences */
  async endRecurrenceAfter(occurrences: number): Promise<void> {
    await this.editRecurrenceButton.click();
    await this.setOccurrences(occurrences);
  }

  /** In the open "Repeat event" dialog: end after a number of occurrences, and apply */
  async setOccurrences(occurrences: number): Promise<void> {
    await this.recurrenceEditor
      .getByRole("spinbutton", { name: "Occurrences" })
      .fill(String(occurrences));
    await this.recurrenceEditor
      .getByRole("button", { name: "Set repetition" })
      .click();
    await this.recurrenceEditor.waitFor({ state: "hidden" });
  }

  /** Move the event to another calendar (while editing) */
  async chooseCalendar(name: string): Promise<void> {
    await this.calendarPicker.click();
    await this.page.getByRole("menuitem", { name, exact: true }).click();
  }

  /** Delete through the actions menu: a non-recurring event, or the given scope of a recurring one */
  async delete(scope?: EditMode): Promise<void> {
    await this.actionsButton.click();
    await this.chooseDelete(scope);
  }

  /** In the open actions menu: delete the event, or the given scope of a recurring one */
  async chooseDelete(scope?: EditMode): Promise<void> {
    const name = scope === undefined ? "Delete" : deleteLabels[scope];
    await this.actionsMenu.getByRole("menuitem", { name, exact: true }).click();
  }

  /** Duplicate through the actions menu: the popover then shows the new, unsaved copy */
  async duplicate(): Promise<void> {
    await this.actionsButton.click();
    await this.actionsMenu
      .getByRole("menuitem", { name: "Duplicate", exact: true })
      .click();
  }

  /** While editing: click the page next to the popover */
  async clickOutside(): Promise<void> {
    // While editing, a mask covers the page around the popover. A dialog that was
    // just closed (e.g. "Remove modified occurrences?") can still be in the DOM
    // with its own mask, which is the dialog itself.
    await this.page
      .locator(".modal-mask:not([role=dialog])")
      .click({ position: { x: 5, y: 5 } });
  }

  /** In the "Discard changes?" dialog: discard them */
  async discardChanges(): Promise<void> {
    await this.discardChangesDialog
      .getByRole("button", { name: "Discard", exact: true })
      .click();
  }

  /** In the "Discard changes?" dialog: cancel, to keep editing */
  async keepEditing(): Promise<void> {
    await this.discardChangesDialog
      .getByRole("button", { name: "Cancel", exact: true })
      .click();
  }

  /** Save with the keyboard shortcut Ctrl+Enter */
  async saveWithShortcut(): Promise<void> {
    await this.page.keyboard.press("Control+Enter");
  }

  /** Click "More details" and return the full editor that opens */
  async moreDetails(): Promise<EventEditor> {
    await this.moreDetailsButton.click();
    const editor = new EventEditor(this.page);
    await editor.root.waitFor();
    return editor;
  }

  async close(): Promise<void> {
    await this.closeButton.click();
    await this.root.waitFor({ state: "hidden" });
  }
}
