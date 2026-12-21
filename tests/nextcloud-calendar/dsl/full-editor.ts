import { expect } from "@playwright/test";
import { mediumDate } from "../../support/dates.ts";
import type { EventEditor } from "../pages/EventEditor.ts";
import {
  editModeHints,
  editModeLabels,
  twelveHourTime,
  type EditMode,
} from "../pages/EventPopover.ts";
import { day, uiStep } from "./step.ts";

/**
 * The full editor ("More details", or what opens on click with the simple
 * editor turned off). A recurring event opens read-only, with an "Edit" menu
 * in the header. Times are HH:MM (24 hours), dates YYYY-MM-DD.
 */
export class FullEditor {
  constructor(private readonly ui: EventEditor) {}

  /** The header has the "Edit" menu of edit modes */
  async expectEditMenu(): Promise<void> {
    return uiStep(
      this.ui.page,
      'Expect "Edit" to be a menu of edit modes',
      async () => {
        await expect(this.ui.editMenuButton).toBeVisible();
      },
    );
  }

  /** No "Edit" menu: the event is being edited already, or has only one edit mode */
  async expectNoEditMenu(): Promise<void> {
    return uiStep(this.ui.page, 'Expect no "Edit" menu', async () => {
      await expect(this.ui.editMenuButton).toBeHidden();
    });
  }

  /** Open the "Edit" menu */
  async openEditMenu(): Promise<void> {
    return uiStep(this.ui.page, 'Open the "Edit" menu', async () => {
      await this.ui.openEditMenu();
    });
  }

  /** The open "Edit" menu offers exactly these modes, in this order */
  async expectEditModeChoices(modes: EditMode[]): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the "Edit" menu to offer ${modes.map((mode) => `"${editModeLabels[mode]}"`).join(", ")}`,
      async () => {
        await expect(this.ui.editModeOptions).toHaveText(
          modes.map((mode) => editModeLabels[mode]),
        );
      },
    );
  }

  /** Choose a mode from the "Edit" menu (opened if needed); waits until editing has started */
  async edit(mode: EditMode): Promise<void> {
    return uiStep(
      this.ui.page,
      `Click "Edit" and choose "${editModeLabels[mode]}"`,
      async () => {
        await this.ui.startEditing(mode);
      },
    );
  }

  /** The event can be edited: there is an "Update" button */
  async expectEditing(): Promise<void> {
    return uiStep(this.ui.page, "Expect the editor to be editing", async () => {
      await expect(this.ui.updateButton).toBeVisible();
    });
  }

  /** The event is only shown: no title field, no "Update" button */
  async expectViewing(): Promise<void> {
    return uiStep(
      this.ui.page,
      "Expect the editor to only show the event",
      async () => {
        await expect(this.ui.title).toBeHidden();
        await expect(this.ui.updateButton).toBeHidden();
      },
    );
  }

  /** The hint says which occurrences the changes apply to */
  async expectEditMode(mode: EditMode): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the hint "${editModeHints[mode]}"`,
      async () => {
        await expect(this.ui.editModeHint).toHaveText(editModeHints[mode]);
      },
    );
  }

  /** No hint about the edit mode */
  async expectNoEditModeHint(): Promise<void> {
    return uiStep(this.ui.page, "Expect no edit mode hint", async () => {
      await expect(this.ui.editModeHint).toBeHidden();
    });
  }

  /** The title field has this value */
  async expectTitle(title: string): Promise<void> {
    return uiStep(this.ui.page, `Expect the title "${title}"`, async () => {
      await expect(this.ui.title).toHaveValue(title);
    });
  }

  /** The editor shows this text somewhere, e.g. the title while viewing */
  async expectShows(text: string): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the editor to show "${text}"`,
      async () => {
        await expect(this.ui.root).toContainText(text);
      },
    );
  }

  /** The editor shows this start while viewing, e.g. "Dec 23, 2026 2:00 PM" */
  async expectShowsStart(date: string, time: string): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the editor to show the start ${day(date)} ${time}`,
      async () => {
        await expect(this.ui.root).toContainText(
          `${mediumDate(date)} ${twelveHourTime(time)}`,
        );
      },
    );
  }

  async setTitle(title: string): Promise<void> {
    return uiStep(this.ui.page, `Set the title to "${title}"`, async () => {
      await this.ui.title.fill(title);
    });
  }

  async setLocation(location: string): Promise<void> {
    return uiStep(
      this.ui.page,
      `Set the location to "${location}"`,
      async () => {
        await this.ui.locationInput.fill(location);
      },
    );
  }

  /** Click "Update", which saves and closes the editor */
  async update(): Promise<void> {
    return uiStep(this.ui.page, 'Click "Update"', async () => {
      await this.ui.updateButton.click();
    });
  }

  /** Click the "×" in the top right corner */
  async clickClose(): Promise<void> {
    return uiStep(this.ui.page, 'Click "Close"', async () => {
      await this.ui.closeButton.click();
    });
  }

  async expectClosed(): Promise<void> {
    return uiStep(
      this.ui.page,
      "Expect the full editor to be closed",
      async () => {
        await expect(this.ui.root).toBeHidden();
      },
    );
  }

  /** "Discard changes?" asks */
  async expectAskedToDiscardChanges(): Promise<void> {
    return uiStep(
      this.ui.page,
      'Expect "Discard changes?" to ask',
      async () => {
        await expect(this.ui.discardChangesDialog).toBeVisible();
      },
    );
  }

  /** In "Discard changes?": discard them */
  async discardChanges(): Promise<void> {
    return uiStep(
      this.ui.page,
      'Click "Discard" in "Discard changes?"',
      async () => {
        await this.ui.discardChanges();
      },
    );
  }
}
