import { expect, type Locator, type Page } from "@playwright/test";
import {
  type EditMode,
  editModeLabels,
  waitForTitleFocus,
} from "./EventPopover.ts";

/**
 * The full editor ("Detailed event editor"): opened with "More details" in the
 * popover, or directly when the simple editor is turned off
 */
export class EventEditor {
  readonly root: Locator;
  /** "Edit" in the header of a read-only recurring event: opens the edit mode menu */
  readonly editMenuButton: Locator;
  /** The entries of the opened edit mode menu */
  readonly editModeOptions: Locator;
  /** While editing a recurring event: which occurrences the changes apply to */
  readonly editModeHint: Locator;
  /** The title field; only there while editing */
  readonly title: Locator;
  readonly locationInput: Locator;
  readonly startDate: Locator;
  /** Saves and closes the editor */
  readonly updateButton: Locator;
  /** The "×" in the top right corner */
  readonly closeButton: Locator;
  /** Asks before closing the editor with unsaved changes */
  readonly discardChangesDialog: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByRole("dialog", { name: "Detailed event editor" });
    // The recurrence's pencil is also called "Edit"
    this.editMenuButton = this.root
      .locator(".app-full__actions")
      .getByRole("button", { name: "Edit", exact: true });
    // The menu is rendered outside of the dialog
    this.editModeOptions = page
      .getByRole("menu", { name: "Edit" })
      .getByRole("menuitem");
    this.editModeHint = this.root.locator(".app-full__edit-mode");
    this.title = this.root.getByRole("textbox", { name: "Title" });
    this.locationInput = this.root.getByRole("textbox", { name: "Location" });
    this.startDate = this.root.getByRole("textbox", { name: "Start date" });
    this.updateButton = this.root.getByRole("button", {
      name: "Update",
      exact: true,
    });
    // The button has no accessible name
    this.closeButton = page.locator(".calendar-edit-full__default-close");
    this.discardChangesDialog = page.getByRole("dialog", {
      name: "Discard changes?",
    });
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

  /** Start editing a read-only recurring event in the given edit mode */
  async startEditing(mode: EditMode): Promise<void> {
    await this.openEditMenu();
    await this.editModeOptions
      .filter({ hasText: editModeLabels[mode] })
      .click();
    await this.updateButton.waitFor();
    await waitForTitleFocus(this.title);
  }

  /** In the "Discard changes?" dialog: discard them */
  async discardChanges(): Promise<void> {
    await this.discardChangesDialog
      .getByRole("button", { name: "Discard", exact: true })
      .click();
  }
}
