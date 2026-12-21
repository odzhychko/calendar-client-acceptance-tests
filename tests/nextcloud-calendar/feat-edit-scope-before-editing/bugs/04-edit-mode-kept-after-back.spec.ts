import { thisWeek } from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { knownBug } from "../../../support/known-bug.ts";
import { expect, test } from "../../fixtures.ts";
import { editModeHints } from "../../pages/EventPopover.ts";

// Bug: after leaving the editor with the browser's Back button, the same
// occurrence can no longer be edited until another event is opened or the
// page is reloaded. Choosing a mode does nothing; the console shows "Error:
// The edit mode has already been chosen".
//
// The PR's store keeps the chosen mode (editMode in
// src/store/calendarObjectInstance.js) until an event is loaded
// (setCalendarObjectInstanceForExistingEvent) or the editor closes through
// closeEditor (resetCalendarObjectInstanceObjectIdAndRecurrenceId). Back does
// neither: the editor's route guards (src/mixins/EditorMixin.js) do not run,
// as Vue Router does not read guards from mixins, and beforeRouteLeave would
// only save. Opening the same occurrence again,
// getCalendarObjectInstanceByObjectIdAndRecurrenceId returns early, as the
// object and recurrence-id did not change, so the old mode stays and
// beginEdit throws. Changes made before Back show up again too.
//
// New in the PR: the edit mode and the check in beginEdit are new.
//
// 8fd58df ("allow editing an occurrence again after leaving its editor")
// fixed it: getCalendarObjectInstanceByObjectIdAndRecurrenceId returned early
// only while no mode was chosen. That caused bugs/07, so e89a954 ("fixup!
// feat(editor): choose the recurrence edit mode before editing") restored the
// early return and instead resets the store in beforeRouteLeave after saving.
// That guard is in the mixin too, so it does not run on Back either, and the
// bug is back.
//
// Back from the full editor to the popover after "More details" has the same
// cause (second test): the popover opens in view mode for the same
// occurrence, so the store keeps the full editor's mode and its unsaved
// changes, which the popover shows as if they were saved.

test.describe("04 Edit mode kept after Back", () => {
  test(
    'Choose "Edit this occurrence", press Back, open the same occurrence again — choosing a mode starts editing',
    knownBug(
      "branch",
      "After leaving the editor with Back, the chosen edit mode stays, so the same occurrence cannot be edited again",
    ),
    async ({ caldav, calendar, story }) => {
      // Every day from Monday to Friday this week
      const wednesday = thisWeek("wednesday");
      await caldav.putEvent(
        vevent({
          summary: "Team sync",
          date: thisWeek("monday"),
          from: "14:00",
          to: "15:00",
          rrule: "FREQ=DAILY;COUNT=5",
        }),
      );

      const popover = await story.step(
        'Open Wednesday\'s "Team sync" and choose "Edit this occurrence" — the popover is editing',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("occurrence");
          await expect(popover.editModeHint).toHaveText(
            editModeHints.occurrence,
          );
          return popover;
        },
      );

      await story.step(
        "Press the browser's Back button without changing anything — the popover closes",
        async () => {
          await calendar.back();
          await expect(popover.root).toBeHidden();
        },
      );

      await story.step(
        'Open Wednesday\'s "Team sync" again and choose "Edit this occurrence" — the popover is editing again',
        async () => {
          const again = await calendar.openEvent("Team sync", wednesday);
          await again.chooseEditMode("occurrence");
          await expect(again.editModeHint).toHaveText(editModeHints.occurrence);
          await expect(again.updateButton).toBeVisible();
        },
      );

      // Nothing was changed, so nothing was stored
      const stored = await caldav.findEvents("Team sync");
      expect(stored).toHaveLength(1);
      expect(splitEvent(stored[0]).exceptions).toHaveLength(0);
    },
  );

  test(
    'Choose "Edit entire series" and rename it, click "More details", press Back — the popover shows "Team sync" and choosing a mode starts editing',
    knownBug(
      "branch",
      "After leaving the editor with Back, the chosen edit mode stays, so the same occurrence cannot be edited again",
    ),
    async ({ caldav, calendar, story }) => {
      // Every day from Monday to Friday this week
      const wednesday = thisWeek("wednesday");
      await caldav.putEvent(
        vevent({
          summary: "Team sync",
          date: thisWeek("monday"),
          from: "14:00",
          to: "15:00",
          rrule: "FREQ=DAILY;COUNT=5",
        }),
      );

      const popover = await story.step(
        'Open Wednesday\'s "Team sync", choose "Edit entire series", change the title to "Team sync (renamed)" and click "More details" — the full editor shows the new title',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("series");
          await popover.title.fill("Team sync (renamed)");
          const editor = await popover.moreDetails();
          await expect(editor.title).toHaveValue("Team sync (renamed)");
          return popover;
        },
      );

      await story.step(
        'Press the browser\'s Back button — the popover shows "Team sync", not the unsaved title',
        async () => {
          await calendar.back();
          await expect(popover.editMenuButton).toBeVisible();
          await expect(popover.root).toContainText("Team sync");
          await expect(popover.root).not.toContainText("Team sync (renamed)");
        },
      );

      await story.step(
        'Choose "Edit this occurrence" — the popover is editing',
        async () => {
          await popover.chooseEditMode("occurrence");
          await expect(popover.editModeHint).toHaveText(
            editModeHints.occurrence,
          );
          await expect(popover.updateButton).toBeVisible();
        },
      );

      // Back saves nothing
      expect(await caldav.findEvents("Team sync (renamed)")).toHaveLength(0);
      const stored = await caldav.findEvents("Team sync");
      expect(stored).toHaveLength(1);
      expect(splitEvent(stored[0]).exceptions).toHaveLength(0);
    },
  );
});
