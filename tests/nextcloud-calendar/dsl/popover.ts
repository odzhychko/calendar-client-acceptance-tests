import { expect } from "@playwright/test";
import { mediumDate } from "../../support/dates.ts";
import {
  deleteLabels,
  editModeHints,
  editModeLabels,
  twelveHourTime,
  type EventPopover,
} from "../pages/EventPopover.ts";
import { FullEditor } from "./full-editor.ts";
import { act, check, day } from "./step.ts";
import { dateOf, driverMode, type Day, type EditMode } from "./words.ts";

export type { EditMode };

/** What "Accept" applies to, for an attendee of a recurring event */
export type AcceptScope = "entire series" | "this occurrence";

const acceptLabels: Record<AcceptScope, string> = {
  "entire series": "Accept entire series",
  "this occurrence": "Accept this occurrence",
};

/** "Edit entire series", as the "Edit" menu calls the mode */
export const editLabel = (mode: EditMode) => editModeLabels[driverMode(mode)];

/** The hint that says which occurrences the changes apply to */
export const editHint = (mode: EditMode) => editModeHints[driverMode(mode)];

/** "Delete entire series", or "Delete" for a single event */
const deleteLabel = (scope?: EditMode) =>
  scope === undefined ? "Delete" : deleteLabels[driverMode(scope)];

export const quoted = (labels: string[]) =>
  labels.map((label) => `"${label}"`).join(", ");

/**
 * The simple editor, a popover over the grid: viewing an event, choosing how
 * to edit it, editing and saving it. Days are weekdays of this week
 * ("wednesday") or dates, times HH:MM (24 hours) in the browser's time zone.
 */
export class Popover {
  constructor(private readonly ui: EventPopover) {}

  private act<T>(title: string, body: () => Promise<T>): Promise<T> {
    return act(this.ui.page, title, body);
  }

  // Choosing the edit mode

  /** "Edit" is a plain button: the event has only one edit mode */
  async hasPlainEditButton(): Promise<void> {
    await check('Popover has a plain "Edit" button, not a menu', async () => {
      await expect(this.ui.editButton).toBeVisible();
      await expect(this.ui.editMenuButton).toBeHidden();
    });
  }

  /** "Edit" is a menu of edit modes */
  async hasEditMenu(): Promise<void> {
    await check('Popover has an "Edit" menu of edit modes', () =>
      expect(this.ui.editMenuButton).toBeVisible(),
    );
  }

  /** There is no way to start editing, e.g. in a read-only calendar */
  async hasNoEditButton(): Promise<void> {
    await check('Popover has no "Edit" button', async () => {
      await expect(this.ui.editButton).toBeHidden();
      await expect(this.ui.editMenuButton).toBeHidden();
    });
  }

  /** Open the "Edit" menu */
  async openEditMenu(): Promise<void> {
    await this.act('Open the "Edit" menu', () => this.ui.openEditMenu());
  }

  /** The open "Edit" menu offers exactly these modes, in this order */
  async offersEditModes(modes: EditMode[]): Promise<void> {
    const labels = modes.map(editLabel);
    await check(`Popover offers ${quoted(labels)}`, () =>
      expect(this.ui.editModeOptions).toHaveText(labels),
    );
  }

  /**
   * Start editing: click "Edit", or choose the mode from the "Edit" menu.
   * Waits until editing has started.
   */
  async edit(mode?: EditMode): Promise<void> {
    await this.act(
      mode === undefined
        ? 'Click "Edit"'
        : `Click "Edit" and choose "${editLabel(mode)}"`,
      () => this.ui.startEditing(mode && driverMode(mode)),
    );
  }

  /** Choose a mode from the "Edit" menu, without waiting for editing to start */
  async chooseEditMode(mode: EditMode): Promise<void> {
    await this.act(`Choose "${editLabel(mode)}" in the "Edit" menu`, () =>
      this.ui.chooseEditMode(driverMode(mode)),
    );
  }

  // Viewing and editing

  /** The popover is open for editing: the title can be changed */
  async isEditing(): Promise<void> {
    await check("Popover is editing", () =>
      expect(this.ui.title).toBeEditable(),
    );
  }

  /** The popover only shows the event: no "Update" button */
  async isViewing(): Promise<void> {
    await check("Popover only shows the event", async () => {
      await expect(this.ui.updateButton).toBeHidden();
      await expect(this.ui.editButton.or(this.ui.editMenuButton)).toBeVisible();
    });
  }

  /** The hint above the title says which occurrences the changes apply to */
  async showsEditMode(mode: EditMode): Promise<void> {
    await check(`Popover shows the hint "${editHint(mode)}"`, () =>
      expect(this.ui.editModeHint).toHaveText(editHint(mode)),
    );
  }

  /** Click the hint above the title, which moves the focus away from the fields */
  async clickEditModeHint(): Promise<void> {
    await this.act("Click the edit mode hint", () =>
      this.ui.editModeHint.click(),
    );
  }

  /** No hint about the edit mode, as for an event that does not repeat */
  async showsNoEditModeHint(): Promise<void> {
    await check("Popover shows no edit mode hint", () =>
      expect(this.ui.editModeHint).toBeHidden(),
    );
  }

  /** The title field has this value */
  async showsTitle(title: string): Promise<void> {
    await check(`Popover shows the title "${title}"`, () =>
      expect(this.ui.title).toHaveValue(title),
    );
  }

  /** The title field has the focus */
  async hasTitleFocused(): Promise<void> {
    await check("Popover has the focus in the title", () =>
      expect(this.ui.title).toBeFocused(),
    );
  }

  /** The popover shows this text somewhere, e.g. the title while viewing */
  async shows(text: string): Promise<void> {
    await check(`Popover shows "${text}"`, () =>
      expect(this.ui.root).toContainText(text),
    );
  }

  /** The popover does not show this text anywhere */
  async doesNotShow(text: string): Promise<void> {
    await check(`Popover does not show "${text}"`, () =>
      expect(this.ui.root).not.toContainText(text),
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

  /** The location row shows this location */
  async showsLocation(location: string): Promise<void> {
    await check(`Popover shows the location "${location}"`, () =>
      expect(this.ui.location).toContainText(location),
    );
  }

  /** No location is shown */
  async showsNoLocation(): Promise<void> {
    await check("Popover shows no location", () =>
      expect(this.ui.location).toBeHidden(),
    );
  }

  /** Change the start time (HH:MM); the end keeps the duration */
  async setStartTime(time: string): Promise<void> {
    await this.act(`Set the start time to ${time}`, () =>
      this.ui.setStartTime(time),
    );
  }

  /** Change the start date; the end keeps the duration */
  async setStartDate(when: Day): Promise<void> {
    await this.act(`Set the start date to ${day(when)}`, () =>
      this.ui.setStartDate(dateOf(when)),
    );
  }

  /** Change the time zone by its city, e.g. "London"; the times stay the same, in the new time zone */
  async setTimeZone(city: string): Promise<void> {
    await this.act(`Set the time zone to ${city}`, () =>
      this.ui.setTimeZone(city),
    );
  }

  async showsStartDate(when: Day): Promise<void> {
    await check(`Popover shows the start date ${day(when)}`, () =>
      expect(this.ui.startDate).toHaveValue(mediumDate(dateOf(when))),
    );
  }

  /** The start time field shows this time (HH:MM) */
  async showsStartTime(time: string): Promise<void> {
    await check(`Popover shows the start time ${time}`, () =>
      expect(this.ui.startTime).toHaveValue(twelveHourTime(time)),
    );
  }

  /** Move the event to another calendar, by its name */
  async setCalendar(name: string): Promise<void> {
    await this.act(`Choose the calendar "${name}"`, () =>
      this.ui.chooseCalendar(name),
    );
  }

  /** The event is in this calendar */
  async showsCalendar(name: string): Promise<void> {
    await check(`Popover shows the calendar "${name}"`, () =>
      expect(this.ui.calendarPicker).toHaveAccessibleName(name),
    );
  }

  /** The calendar cannot be changed */
  async hasCalendarLocked(): Promise<void> {
    await check("Popover does not let the calendar change", () =>
      expect(this.ui.calendarPicker).toBeDisabled(),
    );
  }

  /** The calendar can be changed */
  async hasCalendarChangeable(): Promise<void> {
    await check("Popover lets the calendar change", () =>
      expect(this.ui.calendarPicker).toBeEnabled(),
    );
  }

  // Recurrence

  /** The recurrence summary contains this text, e.g. "Daily" or "5 times" */
  async showsRecurrence(text: string): Promise<void> {
    await check(`Popover shows the recurrence "${text}"`, () =>
      expect(this.ui.recurrenceSummary).toContainText(text),
    );
  }

  /** The recurrence cannot be changed */
  async hasRecurrenceLocked(): Promise<void> {
    await check("Popover does not let the recurrence change", () =>
      expect(this.ui.editRecurrenceButton).toBeHidden(),
    );
  }

  /** The recurrence can be changed */
  async hasRecurrenceChangeable(): Promise<void> {
    await check("Popover lets the recurrence change", () =>
      expect(this.ui.editRecurrenceButton).toBeVisible(),
    );
  }

  /** Let the event repeat every day, week, month or year */
  async repeatEvery(
    frequency: "day" | "week" | "month" | "year",
  ): Promise<void> {
    await this.act(`Repeat every ${frequency}`, () =>
      this.ui.repeatEvery(frequency),
    );
  }

  /** Let the recurrence end after a number of occurrences */
  async endRecurrenceAfter(occurrences: number): Promise<void> {
    await this.act(`End the recurrence after ${occurrences} times`, () =>
      this.ui.endRecurrenceAfter(occurrences),
    );
  }

  /** Open the "Repeat event" dialog */
  async openRecurrenceEditor(): Promise<void> {
    await this.act('Open the "Repeat event" dialog', async () => {
      await this.ui.editRecurrenceButton.click();
      await expect(this.ui.recurrenceEditor).toBeVisible();
    });
  }

  /** In the open "Repeat event" dialog: end after a number of occurrences, and apply */
  async setOccurrences(occurrences: number): Promise<void> {
    await this.act(
      `Repeat ${occurrences} times in the "Repeat event" dialog`,
      () => this.ui.setOccurrences(occurrences),
    );
  }

  // Saving

  /** Click "Update", which saves the changes to an existing event: the popover closes */
  async update(): Promise<void> {
    await this.act('Click "Update"', async () => {
      await this.ui.updateButton.click();
      await expect(
        this.ui.root,
        "The popover closes after saving",
      ).toBeHidden();
    });
  }

  /**
   * Click "Update" without waiting for the popover to close, for when
   * something else is expected, e.g. a question
   */
  async clickUpdate(): Promise<void> {
    await this.act('Click "Update"', () => this.ui.updateButton.click());
  }

  /** Click "Save", which saves a new event */
  async save(): Promise<void> {
    await this.act('Click "Save"', () => this.ui.saveButton.click());
  }

  /** Save with the keyboard shortcut Ctrl+Enter */
  async saveWithShortcut(): Promise<void> {
    await this.act("Press Ctrl+Enter to save", () =>
      this.ui.saveWithShortcut(),
    );
  }

  /** There is a "Save" button, as for a new event */
  async hasSaveButton(): Promise<void> {
    await check('Popover has a "Save" button', () =>
      expect(this.ui.saveButton).toBeVisible(),
    );
  }

  /** There is an "Update" button */
  async hasUpdateButton(): Promise<void> {
    await check('Popover has an "Update" button', () =>
      expect(this.ui.updateButton).toBeVisible(),
    );
  }

  /** There is no "Update" button */
  async hasNoUpdateButton(): Promise<void> {
    await check('Popover has no "Update" button', () =>
      expect(this.ui.updateButton).toBeHidden(),
    );
  }

  /** "Update" is a single button that saves right away, not a menu */
  async hasSingleUpdateButton(): Promise<void> {
    await check(
      'Popover has a single "Update" button, not a menu',
      async () => {
        await expect(this.ui.updateButton).toBeVisible();
        await expect(this.ui.updateButton).not.toHaveAttribute("aria-haspopup");
      },
    );
  }

  /** No menu is open on the page */
  async hasNoMenuOpen(): Promise<void> {
    await check("No menu is open", () =>
      expect(this.ui.page.getByRole("menu")).toHaveCount(0),
    );
  }

  /** "Remove modified occurrences?" asks, saying how many would be removed */
  async asksToRemoveModifiedOccurrences(count: number): Promise<void> {
    await check(
      `"Remove modified occurrences?" asks about ${count} occurrence${count === 1 ? "" : "s"}`,
      async () => {
        await expect(this.ui.removeModifiedOccurrencesDialog).toBeVisible();
        await expect(this.ui.removeModifiedOccurrencesDialog).toContainText(
          count === 1
            ? "1 modified occurrence no longer matches the new recurrence and will be removed."
            : `${count} modified occurrences no longer match the new recurrence and will be removed.`,
        );
      },
    );
  }

  /** "Remove modified occurrences?" does not ask */
  async doesNotAskToRemoveModifiedOccurrences(): Promise<void> {
    await check('"Remove modified occurrences?" does not ask', () =>
      expect(this.ui.removeModifiedOccurrencesDialog).toBeHidden(),
    );
  }

  /** In "Remove modified occurrences?": "Save", which removes them */
  async confirmRemovingModifiedOccurrences(): Promise<void> {
    await this.act(
      'Click "Save" in "Remove modified occurrences?"',
      async () => {
        await this.ui.removeModifiedOccurrencesDialog
          .getByRole("button", { name: "Save" })
          .click();
        await expect(this.ui.removeModifiedOccurrencesDialog).toBeHidden();
      },
    );
  }

  /** In "Remove modified occurrences?": "Cancel", to keep editing */
  async cancelRemovingModifiedOccurrences(): Promise<void> {
    await this.act(
      'Click "Cancel" in "Remove modified occurrences?"',
      async () => {
        await this.ui.removeModifiedOccurrencesDialog
          .getByRole("button", { name: "Cancel" })
          .click();
        await expect(this.ui.removeModifiedOccurrencesDialog).toBeHidden();
      },
    );
  }

  // Leaving

  /** Click "Close" */
  async close(): Promise<void> {
    await this.act("Close the popover", () => this.ui.close());
  }

  /** Click "Close" without waiting for the popover to close, e.g. when it asks first */
  async clickClose(): Promise<void> {
    await this.act('Click "Close"', () => this.ui.closeButton.click());
  }

  /** Click the page next to the popover */
  async clickOutside(): Promise<void> {
    await this.act("Click outside the popover", () => this.ui.clickOutside());
  }

  async isClosed(): Promise<void> {
    await check("Popover is closed", () => expect(this.ui.root).toBeHidden());
  }

  async isOpen(): Promise<void> {
    await check("Popover is open", () => expect(this.ui.root).toBeVisible());
  }

  /** "Discard changes?" asks */
  async asksToDiscardChanges(): Promise<void> {
    await check('"Discard changes?" asks', () =>
      expect(this.ui.discardChangesDialog).toBeVisible(),
    );
  }

  /** "Discard changes?" does not ask */
  async doesNotAskToDiscardChanges(): Promise<void> {
    await check('"Discard changes?" does not ask', () =>
      expect(this.ui.discardChangesDialog).toBeHidden(),
    );
  }

  /** In "Discard changes?": discard them */
  async discardChanges(): Promise<void> {
    await this.act('Click "Discard" in "Discard changes?"', () =>
      this.ui.discardChanges(),
    );
  }

  /** In "Discard changes?": cancel, to keep editing */
  async keepEditing(): Promise<void> {
    await this.act('Click "Cancel" in "Discard changes?"', async () => {
      await this.ui.keepEditing();
      await expect(this.ui.discardChangesDialog).toBeHidden();
    });
  }

  /** Click "More details": the full editor opens */
  async moreDetails(): Promise<FullEditor> {
    return this.act(
      'Click "More details"',
      async () => new FullEditor(await this.ui.moreDetails()),
    );
  }

  // Actions menu

  /** Open the "…" actions menu */
  async openActions(): Promise<void> {
    await this.act('Open the "Actions" menu', () =>
      this.ui.actionsButton.click(),
    );
  }

  /** The open actions menu offers exactly these ways to delete a recurring event, in this order */
  async offersDeletes(scopes: EditMode[]): Promise<void> {
    const labels = scopes.map((scope) => deleteLabel(scope));
    await check(`Popover offers ${quoted(labels)}`, () =>
      expect(this.ui.actionsMenuItems.filter({ hasText: "Delete" })).toHaveText(
        labels,
      ),
    );
  }

  /** The open actions menu offers this way to delete a recurring event, among others */
  async offersDelete(scope: EditMode): Promise<void> {
    const label = deleteLabel(scope);
    await check(`Popover offers "${label}"`, () =>
      expect(this.ui.actionsMenuItems.filter({ hasText: label })).toBeVisible(),
    );
  }

  /** In the open actions menu: delete the event, or the given scope of a recurring one */
  async chooseDelete(scope?: EditMode): Promise<void> {
    await this.act(`Choose "${deleteLabel(scope)}" in the "Actions" menu`, () =>
      this.ui.chooseDelete(scope && driverMode(scope)),
    );
  }

  /** Delete through the actions menu: the event, or the given scope of a recurring one */
  async delete(scope?: EditMode): Promise<void> {
    await this.act(
      `Delete with "${deleteLabel(scope)}" in the "Actions" menu`,
      () => this.ui.delete(scope && driverMode(scope)),
    );
  }

  /** Duplicate through the actions menu: the popover then shows the new, unsaved copy */
  async duplicate(): Promise<void> {
    await this.act('Choose "Duplicate" in the "Actions" menu', () =>
      this.ui.duplicate(),
    );
  }

  // Invitations

  /** The "Accept" button applies to the entire series or this occurrence */
  async offersAccept(scope: AcceptScope): Promise<void> {
    await check(`Popover offers "${acceptLabels[scope]}"`, () =>
      expect(this.ui.acceptButton).toHaveText(acceptLabels[scope]),
    );
  }

  /** There is no "Accept" button, e.g. after accepting */
  async hasNoAcceptButton(): Promise<void> {
    await check('Popover has no "Accept" button', () =>
      expect(this.ui.acceptButton).toBeHidden(),
    );
  }

  /** Click "Accept" */
  async accept(): Promise<void> {
    await this.act('Click "Accept"', () => this.ui.acceptButton.click());
  }
}
