import type { Locator, Page } from "@playwright/test";

export type EditMode = "occurrence" | "future" | "series";

export const editModeLabels: Record<EditMode, string> = {
  occurrence: "Edit this occurrence",
  future: "Edit this and future occurrences",
  series: "Edit entire series",
};

/** The simple editor popover that opens when clicking an event in the grid */
export class EventPopover {
  readonly root: Locator;
  /** "Edit" when only one edit mode applies: starts editing directly */
  readonly editButton: Locator;
  /** "Edit" when several edit modes apply: opens the edit mode menu */
  readonly editMenuButton: Locator;
  /** The entries of the opened edit mode menu */
  readonly editModeOptions: Locator;
  readonly title: Locator;
  /** Shows the event's calendar; a menu of calendars while editing */
  readonly calendarPicker: Locator;
  /** Saves a new event */
  readonly saveButton: Locator;
  /** Saves an existing event */
  readonly updateButton: Locator;
  readonly closeButton: Locator;
  /** The "…" menu with copy link, export, duplicate and delete */
  readonly actionsButton: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByRole("dialog", { name: "Simple event editor" });
    const edit = this.root.getByRole("button", { name: "Edit", exact: true });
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
    this.title = this.root.getByRole("textbox", { name: "Title" });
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
    this.actionsButton = this.root.getByRole("button", {
      name: "Actions",
      exact: true,
    });
  }

  /** Move the event to another calendar (while editing) */
  async chooseCalendar(name: string): Promise<void> {
    await this.calendarPicker.click();
    await this.page.getByRole("menuitem", { name, exact: true }).click();
  }

  /** Delete a non-recurring event through the actions menu */
  async delete(): Promise<void> {
    await this.actionsButton.click();
    await this.page
      .getByRole("menuitem", { name: "Delete", exact: true })
      .click();
  }

  async close(): Promise<void> {
    await this.closeButton.click();
    await this.root.waitFor({ state: "hidden" });
  }

  /** Start editing, choosing the edit mode from the menu when the event offers several */
  async startEditing(mode?: EditMode): Promise<void> {
    if (mode === undefined) {
      await this.editButton.click();
      return;
    }
    await this.editMenuButton.click();
    await this.editModeOptions
      .filter({ hasText: editModeLabels[mode] })
      .click();
  }
}
