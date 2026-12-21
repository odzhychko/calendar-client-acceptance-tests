import { expect } from "@playwright/test";
import { mediumDate } from "../../support/dates.ts";
import {
  deleteLabels,
  editModeHints,
  editModeLabels,
  twelveHourTime,
  type EditMode,
  type EventPopover,
} from "../pages/EventPopover.ts";
import { FullEditor } from "./full-editor.ts";
import { day, uiStep } from "./step.ts";

export type { EditMode };

/** What "Accept" applies to, for an attendee of a recurring event */
export type AcceptScope = "series" | "occurrence";

const acceptLabels: Record<AcceptScope, string> = {
  series: "Accept entire series",
  occurrence: "Accept this occurrence",
};

/**
 * The simple editor, a popover over the grid: viewing an event, choosing how
 * to edit it, editing and saving it. Times are HH:MM (24 hours) in the
 * browser's time zone, dates YYYY-MM-DD.
 */
export class Popover {
  constructor(private readonly ui: EventPopover) {}

  // Choosing the edit mode

  /** "Edit" is a plain button: the event has only one edit mode */
  async expectPlainEditButton(): Promise<void> {
    return uiStep(
      this.ui.page,
      'Expect a plain "Edit" button, not a menu',
      async () => {
        await expect(this.ui.editButton).toBeVisible();
        await expect(this.ui.editMenuButton).toBeHidden();
      },
    );
  }

  /** "Edit" is a menu of edit modes */
  async expectEditMenu(): Promise<void> {
    return uiStep(
      this.ui.page,
      'Expect "Edit" to be a menu of edit modes',
      async () => {
        await expect(this.ui.editMenuButton).toBeVisible();
      },
    );
  }

  /** There is no way to start editing, e.g. in a read-only calendar */
  async expectNoEditButton(): Promise<void> {
    return uiStep(this.ui.page, 'Expect no "Edit" button', async () => {
      await expect(this.ui.editButton).toBeHidden();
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

  /**
   * Start editing: click "Edit", or choose the mode from the "Edit" menu.
   * Waits until editing has started.
   */
  async edit(mode?: EditMode): Promise<void> {
    return uiStep(
      this.ui.page,
      mode === undefined
        ? 'Click "Edit"'
        : `Click "Edit" and choose "${editModeLabels[mode]}"`,
      async () => {
        await this.ui.startEditing(mode);
      },
    );
  }

  /** Choose a mode from the "Edit" menu, without waiting for editing to start */
  async chooseEditMode(mode: EditMode): Promise<void> {
    return uiStep(
      this.ui.page,
      `Choose "${editModeLabels[mode]}" in the "Edit" menu`,
      async () => {
        await this.ui.chooseEditMode(mode);
      },
    );
  }

  // Viewing and editing

  /** The popover is open for editing: the title can be changed and "Update" or "Save" is there */
  async expectEditing(): Promise<void> {
    return uiStep(
      this.ui.page,
      "Expect the popover to be editing",
      async () => {
        await expect(this.ui.title).toBeEditable();
      },
    );
  }

  /** The popover only shows the event: no "Update" button */
  async expectViewing(): Promise<void> {
    return uiStep(
      this.ui.page,
      "Expect the popover to only show the event",
      async () => {
        await expect(this.ui.updateButton).toBeHidden();
        await expect(
          this.ui.editButton.or(this.ui.editMenuButton),
        ).toBeVisible();
      },
    );
  }

  /** The hint above the title says which occurrences the changes apply to */
  async expectEditMode(mode: EditMode): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the hint "${editModeHints[mode]}"`,
      async () => {
        await expect(this.ui.editModeHint).toHaveText(editModeHints[mode]);
      },
    );
  }

  /** Click the hint above the title, which moves the focus away from the fields */
  async clickEditModeHint(): Promise<void> {
    return uiStep(this.ui.page, "Click the edit mode hint", async () => {
      await this.ui.editModeHint.click();
    });
  }

  /** No hint about the edit mode, as for an event that does not repeat */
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

  /** The title field has the focus */
  async expectTitleFocused(): Promise<void> {
    return uiStep(
      this.ui.page,
      "Expect the title field to have the focus",
      async () => {
        await expect(this.ui.title).toBeFocused();
      },
    );
  }

  /** The popover shows this text somewhere, e.g. the title while viewing */
  async expectShows(text: string): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the popover to show "${text}"`,
      async () => {
        await expect(this.ui.root).toContainText(text);
      },
    );
  }

  /** The popover does not show this text anywhere */
  async expectDoesNotShow(text: string): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the popover not to show "${text}"`,
      async () => {
        await expect(this.ui.root).not.toContainText(text);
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

  /** The location row shows this location */
  async expectLocation(location: string): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the location "${location}"`,
      async () => {
        await expect(this.ui.location).toContainText(location);
      },
    );
  }

  /** No location is shown */
  async expectNoLocation(): Promise<void> {
    return uiStep(this.ui.page, "Expect no location", async () => {
      await expect(this.ui.location).toBeHidden();
    });
  }

  /** Change the start time; the end keeps the duration */
  async setStartTime(time: string): Promise<void> {
    return uiStep(this.ui.page, `Set the start time to ${time}`, async () => {
      await this.ui.setStartTime(time);
    });
  }

  /** Change the start date; the end keeps the duration */
  async setStartDate(date: string): Promise<void> {
    return uiStep(
      this.ui.page,
      `Set the start date to ${day(date)}`,
      async () => {
        await this.ui.setStartDate(date);
      },
    );
  }

  /** Change the time zone by its city, e.g. "London"; the times stay the same, in the new time zone */
  async setTimeZone(city: string): Promise<void> {
    return uiStep(this.ui.page, `Set the time zone to ${city}`, async () => {
      await this.ui.setTimeZone(city);
    });
  }

  async expectStartDate(date: string): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the start date ${day(date)}`,
      async () => {
        await expect(this.ui.startDate).toHaveValue(mediumDate(date));
      },
    );
  }

  async expectStartTime(time: string): Promise<void> {
    return uiStep(this.ui.page, `Expect the start time ${time}`, async () => {
      await expect(this.ui.startTime).toHaveValue(twelveHourTime(time));
    });
  }

  /** Move the event to another calendar, by its name */
  async setCalendar(name: string): Promise<void> {
    return uiStep(this.ui.page, `Choose the calendar "${name}"`, async () => {
      await this.ui.chooseCalendar(name);
    });
  }

  /** The event is in this calendar */
  async expectCalendar(name: string): Promise<void> {
    return uiStep(this.ui.page, `Expect the calendar "${name}"`, async () => {
      await expect(this.ui.calendarPicker).toHaveAccessibleName(name);
    });
  }

  /** The calendar cannot be changed */
  async expectCalendarLocked(): Promise<void> {
    return uiStep(
      this.ui.page,
      "Expect the calendar not to be changeable",
      async () => {
        await expect(this.ui.calendarPicker).toBeDisabled();
      },
    );
  }

  /** The calendar can be changed */
  async expectCalendarChangeable(): Promise<void> {
    return uiStep(
      this.ui.page,
      "Expect the calendar to be changeable",
      async () => {
        await expect(this.ui.calendarPicker).toBeEnabled();
      },
    );
  }

  // Recurrence

  /** The recurrence summary contains this text, e.g. "Daily" or "5 times" */
  async expectRecurrence(text: string): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the recurrence to say "${text}"`,
      async () => {
        await expect(this.ui.recurrenceSummary).toContainText(text);
      },
    );
  }

  /** The recurrence cannot be changed */
  async expectRecurrenceLocked(): Promise<void> {
    return uiStep(
      this.ui.page,
      "Expect the recurrence not to be changeable",
      async () => {
        await expect(this.ui.editRecurrenceButton).toBeHidden();
      },
    );
  }

  /** The recurrence can be changed */
  async expectRecurrenceChangeable(): Promise<void> {
    return uiStep(
      this.ui.page,
      "Expect the recurrence to be changeable",
      async () => {
        await expect(this.ui.editRecurrenceButton).toBeVisible();
      },
    );
  }

  /** Let the event repeat every day, week, month or year */
  async repeatEvery(
    frequency: "day" | "week" | "month" | "year",
  ): Promise<void> {
    return uiStep(this.ui.page, `Repeat every ${frequency}`, async () => {
      await this.ui.repeatEvery(frequency);
    });
  }

  /** Let the recurrence end after a number of occurrences */
  async endRecurrenceAfter(occurrences: number): Promise<void> {
    return uiStep(
      this.ui.page,
      `End the recurrence after ${occurrences} times`,
      async () => {
        await this.ui.endRecurrenceAfter(occurrences);
      },
    );
  }

  /** Open the "Repeat event" dialog */
  async openRecurrenceEditor(): Promise<void> {
    return uiStep(this.ui.page, 'Open the "Repeat event" dialog', async () => {
      await this.ui.editRecurrenceButton.click();
      await expect(this.ui.recurrenceEditor).toBeVisible();
    });
  }

  /** In the open "Repeat event" dialog: end after a number of occurrences, and apply */
  async setOccurrences(occurrences: number): Promise<void> {
    return uiStep(
      this.ui.page,
      `Repeat ${occurrences} times in the "Repeat event" dialog`,
      async () => {
        await this.ui.setOccurrences(occurrences);
      },
    );
  }

  // Saving

  /** Click "Update", which saves the changes to an existing event */
  async update(): Promise<void> {
    return uiStep(this.ui.page, 'Click "Update"', async () => {
      await this.ui.updateButton.click();
    });
  }

  /** Click "Save", which saves a new event */
  async save(): Promise<void> {
    return uiStep(this.ui.page, 'Click "Save"', async () => {
      await this.ui.saveButton.click();
    });
  }

  /** Save with the keyboard shortcut Ctrl+Enter */
  async saveWithShortcut(): Promise<void> {
    return uiStep(this.ui.page, "Press Ctrl+Enter to save", async () => {
      await this.ui.saveWithShortcut();
    });
  }

  /** There is a "Save" button, as for a new event */
  async expectSaveButton(): Promise<void> {
    return uiStep(this.ui.page, 'Expect a "Save" button', async () => {
      await expect(this.ui.saveButton).toBeVisible();
    });
  }

  /** There is an "Update" button */
  async expectUpdateButton(): Promise<void> {
    return uiStep(this.ui.page, 'Expect an "Update" button', async () => {
      await expect(this.ui.updateButton).toBeVisible();
    });
  }

  /** There is no "Update" button */
  async expectNoUpdateButton(): Promise<void> {
    return uiStep(this.ui.page, 'Expect no "Update" button', async () => {
      await expect(this.ui.updateButton).toBeHidden();
    });
  }

  /** "Update" is a single button that saves right away, not a menu */
  async expectUpdateIsSingleButton(): Promise<void> {
    return uiStep(
      this.ui.page,
      'Expect "Update" to be a single button, not a menu',
      async () => {
        await expect(this.ui.updateButton).toBeVisible();
        await expect(this.ui.updateButton).not.toHaveAttribute("aria-haspopup");
      },
    );
  }

  /** No menu is open on the page */
  async expectNoMenuOpen(): Promise<void> {
    return uiStep(this.ui.page, "Expect no open menu", async () => {
      await expect(this.ui.page.getByRole("menu")).toHaveCount(0);
    });
  }

  /** "Remove modified occurrences?" asks, saying how many would be removed */
  async expectAskedToRemoveModifiedOccurrences(count: number): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect "Remove modified occurrences?" to ask about ${count} occurrence${count === 1 ? "" : "s"}`,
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
  async expectNotAskedToRemoveModifiedOccurrences(): Promise<void> {
    return uiStep(
      this.ui.page,
      'Expect no "Remove modified occurrences?"',
      async () => {
        await expect(this.ui.removeModifiedOccurrencesDialog).toBeHidden();
      },
    );
  }

  /** In "Remove modified occurrences?": "Save", which removes them */
  async confirmRemovingModifiedOccurrences(): Promise<void> {
    return uiStep(
      this.ui.page,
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
    return uiStep(
      this.ui.page,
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
    return uiStep(this.ui.page, "Close the popover", async () => {
      await this.ui.close();
    });
  }

  /** Click "Close" without waiting for the popover to close, e.g. when it asks first */
  async clickClose(): Promise<void> {
    return uiStep(this.ui.page, 'Click "Close"', async () => {
      await this.ui.closeButton.click();
    });
  }

  /** Click the page next to the popover */
  async clickOutside(): Promise<void> {
    return uiStep(this.ui.page, "Click outside the popover", async () => {
      await this.ui.clickOutside();
    });
  }

  async expectClosed(): Promise<void> {
    return uiStep(this.ui.page, "Expect the popover to be closed", async () => {
      await expect(this.ui.root).toBeHidden();
    });
  }

  async expectOpen(): Promise<void> {
    return uiStep(this.ui.page, "Expect the popover to be open", async () => {
      await expect(this.ui.root).toBeVisible();
    });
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

  /** "Discard changes?" does not ask */
  async expectNotAskedToDiscardChanges(): Promise<void> {
    return uiStep(this.ui.page, 'Expect no "Discard changes?"', async () => {
      await expect(this.ui.discardChangesDialog).toBeHidden();
    });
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

  /** In "Discard changes?": cancel, to keep editing */
  async keepEditing(): Promise<void> {
    return uiStep(
      this.ui.page,
      'Click "Cancel" in "Discard changes?"',
      async () => {
        await this.ui.keepEditing();
        await expect(this.ui.discardChangesDialog).toBeHidden();
      },
    );
  }

  /** Click "More details": the full editor opens */
  async moreDetails(): Promise<FullEditor> {
    return uiStep(this.ui.page, 'Click "More details"', async () => {
      return new FullEditor(await this.ui.moreDetails());
    });
  }

  // Actions menu

  /** Open the "…" actions menu */
  async openActions(): Promise<void> {
    return uiStep(this.ui.page, 'Open the "Actions" menu', async () => {
      await this.ui.actionsButton.click();
    });
  }

  /**
   * The open actions menu offers exactly these ways to delete, in this order:
   * a scope each for a recurring event, `null` for the plain "Delete" of a single event
   */
  async expectDeleteChoices(scopes: (EditMode | null)[]): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the "Actions" menu to offer ${scopes.map((scope) => `"${scope === null ? "Delete" : deleteLabels[scope]}"`).join(", ")}`,
      async () => {
        await expect(
          this.ui.actionsMenuItems.filter({ hasText: "Delete" }),
        ).toHaveText(
          scopes.map((scope) =>
            scope === null ? "Delete" : deleteLabels[scope],
          ),
        );
      },
    );
  }

  /** The open actions menu offers this way to delete, among others: a scope of a recurring event, or `null` for the plain "Delete" */
  async expectDeleteChoice(scope: EditMode | null): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the "Actions" menu to offer "${scope === null ? "Delete" : deleteLabels[scope]}"`,
      async () => {
        await expect(
          this.ui.actionsMenuItems.filter({
            hasText: scope === null ? "Delete" : deleteLabels[scope],
          }),
        ).toBeVisible();
      },
    );
  }

  /** In the open actions menu: delete the event, or the given scope of a recurring one */
  async chooseDelete(scope?: EditMode): Promise<void> {
    return uiStep(
      this.ui.page,
      `Choose "${scope === undefined ? "Delete" : deleteLabels[scope]}" in the "Actions" menu`,
      async () => {
        await this.ui.chooseDelete(scope);
      },
    );
  }

  /** Delete through the actions menu: the event, or the given scope of a recurring one */
  async delete(scope?: EditMode): Promise<void> {
    return uiStep(
      this.ui.page,
      `Delete with "${scope === undefined ? "Delete" : deleteLabels[scope]}" in the "Actions" menu`,
      async () => {
        await this.ui.delete(scope);
      },
    );
  }

  /** Duplicate through the actions menu: the popover then shows the new, unsaved copy */
  async duplicate(): Promise<void> {
    return uiStep(
      this.ui.page,
      'Choose "Duplicate" in the "Actions" menu',
      async () => {
        await this.ui.duplicate();
      },
    );
  }

  // Invitations

  /** The "Accept" button applies to the entire series or this occurrence */
  async expectAcceptScope(scope: AcceptScope): Promise<void> {
    return uiStep(
      this.ui.page,
      `Expect the button "${acceptLabels[scope]}"`,
      async () => {
        await expect(this.ui.acceptButton).toHaveText(acceptLabels[scope]);
      },
    );
  }

  /** There is no "Accept" button, e.g. after accepting */
  async expectNoAcceptButton(): Promise<void> {
    return uiStep(this.ui.page, 'Expect no "Accept" button', async () => {
      await expect(this.ui.acceptButton).toBeHidden();
    });
  }

  /** Click "Accept" */
  async accept(): Promise<void> {
    return uiStep(this.ui.page, 'Click "Accept"', async () => {
      await this.ui.acceptButton.click();
    });
  }
}
