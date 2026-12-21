import { expect } from "@playwright/test";
import { mediumDate } from "../../support/dates.ts";
import type { EventEditor } from "../pages/EventEditor.ts";
import { twelveHourTime } from "../pages/EventPopover.ts";
import { editHint, editLabel, quoted } from "./popover.ts";
import { act, check, day } from "./step.ts";
import { dateOf, driverMode, type Day, type EditMode } from "./words.ts";

/**
 * The full editor ("More details", or what opens on click with the simple
 * editor turned off). A recurring event opens read-only, with an "Edit" menu
 * in the header. Days are weekdays of this week ("wednesday") or dates, times
 * HH:MM (24 hours).
 */
export class FullEditor {
  constructor(private readonly ui: EventEditor) {}

  private act<T>(title: string, body: () => Promise<T>): Promise<T> {
    return act(this.ui.page, title, body);
  }

  /** The header has the "Edit" menu of edit modes */
  async hasEditMenu(): Promise<void> {
    await check('Full editor has an "Edit" menu of edit modes', () =>
      expect(this.ui.editMenuButton).toBeVisible(),
    );
  }

  /** No "Edit" menu: the event is being edited already, or has only one edit mode */
  async hasNoEditMenu(): Promise<void> {
    await check('Full editor has no "Edit" menu', () =>
      expect(this.ui.editMenuButton).toBeHidden(),
    );
  }

  /** Open the "Edit" menu */
  async openEditMenu(): Promise<void> {
    await this.act('Open the "Edit" menu', () => this.ui.openEditMenu());
  }

  /** The open "Edit" menu offers exactly these modes, in this order */
  async offersEditModes(modes: EditMode[]): Promise<void> {
    const labels = modes.map(editLabel);
    await check(`Full editor offers ${quoted(labels)}`, () =>
      expect(this.ui.editModeOptions).toHaveText(labels),
    );
  }

  /** Choose a mode from the "Edit" menu (opened if needed); waits until editing has started */
  async edit(mode: EditMode): Promise<void> {
    await this.act(`Click "Edit" and choose "${editLabel(mode)}"`, () =>
      this.ui.startEditing(driverMode(mode)),
    );
  }

  /** The event can be edited: there is an "Update" button */
  async isEditing(): Promise<void> {
    await check("Full editor is editing", () =>
      expect(this.ui.updateButton).toBeVisible(),
    );
  }

  /** The event is only shown: no title field, no "Update" button */
  async isViewing(): Promise<void> {
    await check("Full editor only shows the event", async () => {
      await expect(this.ui.title).toBeHidden();
      await expect(this.ui.updateButton).toBeHidden();
    });
  }

  /** The hint says which occurrences the changes apply to */
  async showsEditMode(mode: EditMode): Promise<void> {
    await check(`Full editor shows the hint "${editHint(mode)}"`, () =>
      expect(this.ui.editModeHint).toHaveText(editHint(mode)),
    );
  }

  /** No hint about the edit mode */
  async showsNoEditModeHint(): Promise<void> {
    await check("Full editor shows no edit mode hint", () =>
      expect(this.ui.editModeHint).toBeHidden(),
    );
  }

  /** The title field has this value */
  async showsTitle(title: string): Promise<void> {
    await check(`Full editor shows the title "${title}"`, () =>
      expect(this.ui.title).toHaveValue(title),
    );
  }

  /** The editor shows this text somewhere, e.g. the title while viewing */
  async shows(text: string): Promise<void> {
    await check(`Full editor shows "${text}"`, () =>
      expect(this.ui.root).toContainText(text),
    );
  }

  /** The editor shows this start while viewing (day and HH:MM), e.g. "Dec 23, 2026 2:00 PM" */
  async showsStart(when: Day, time: string): Promise<void> {
    await check(`Full editor shows the start ${day(when)} ${time}`, () =>
      expect(this.ui.root).toContainText(
        `${mediumDate(dateOf(when))} ${twelveHourTime(time)}`,
      ),
    );
  }

  async setTitle(title: string): Promise<void> {
    await this.act(`Set the title to "${title}"`, () =>
      this.ui.title.fill(title),
    );
  }

  async setLocation(location: string): Promise<void> {
    await this.act(`Set the location to "${location}"`, () =>
      this.ui.locationInput.fill(location),
    );
  }

  /** Click "Update", which saves the changes: the full editor closes */
  async update(): Promise<void> {
    await this.act('Click "Update"', async () => {
      await this.ui.updateButton.click();
      await expect(
        this.ui.root,
        "The full editor closes after saving",
      ).toBeHidden();
    });
  }

  /**
   * Click "Update" without waiting for the full editor to close, for when
   * something else is expected, e.g. a question
   */
  async clickUpdate(): Promise<void> {
    await this.act('Click "Update"', () => this.ui.updateButton.click());
  }

  /** Click the "×" in the top right corner */
  async clickClose(): Promise<void> {
    await this.act('Click "Close"', () => this.ui.closeButton.click());
  }

  async isClosed(): Promise<void> {
    await check("Full editor is closed", () =>
      expect(this.ui.root).toBeHidden(),
    );
  }

  /** "Discard changes?" asks */
  async asksToDiscardChanges(): Promise<void> {
    await check('"Discard changes?" asks', () =>
      expect(this.ui.discardChangesDialog).toBeVisible(),
    );
  }

  /** In "Discard changes?": discard them */
  async discardChanges(): Promise<void> {
    await this.act('Click "Discard" in "Discard changes?"', () =>
      this.ui.discardChanges(),
    );
  }
}
