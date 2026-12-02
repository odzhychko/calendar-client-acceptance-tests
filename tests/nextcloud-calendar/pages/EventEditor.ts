import type { Locator, Page } from "@playwright/test";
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
  /** Saves and closes the editor */
  readonly updateButton: Locator;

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
    this.updateButton = this.root.getByRole("button", {
      name: "Update",
      exact: true,
    });
  }

  /** Start editing a read-only recurring event in the given edit mode */
  async startEditing(mode: EditMode): Promise<void> {
    await this.editMenuButton.click();
    await this.editModeOptions
      .filter({ hasText: editModeLabels[mode] })
      .click();
    await this.updateButton.waitFor();
    await waitForTitleFocus(this.title);
  }
}
