import { thisWeek } from "../../../support/dates.ts";
import { knownBug } from "../../../support/known-bug.ts";
import { test } from "../../fixtures.ts";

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
    async ({ server, app }) => {
      // Every day from Monday to Friday this week
      const wednesday = thisWeek("wednesday");
      await server.addEvent({
        summary: "Team sync",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
      });

      // Open Wednesday's "Team sync" and choose "Edit this occurrence" — the
      // popover is editing
      await app.openWeek(wednesday);
      const popover = await app.openEvent("Team sync", wednesday);
      await popover.edit("occurrence");
      await popover.expectEditMode("occurrence");

      // Press the browser's Back button without changing anything — the popover
      // closes
      await app.back();
      await popover.expectClosed();

      // Open Wednesday's "Team sync" again and choose "Edit this occurrence" —
      // the popover is editing again
      const again = await app.openEvent("Team sync", wednesday);
      await again.chooseEditMode("occurrence");
      await again.expectEditMode("occurrence");
      await again.expectUpdateButton();

      // Nothing was changed, so nothing was stored
      await server.expectEvent("Team sync", {
        exceptions: [],
      });
    },
  );

  test(
    'Choose "Edit entire series" and rename it, click "More details", press Back — the popover shows "Team sync" and choosing a mode starts editing',
    knownBug(
      "branch",
      "After leaving the editor with Back, the chosen edit mode stays, so the same occurrence cannot be edited again",
    ),
    async ({ server, app }) => {
      // Every day from Monday to Friday this week
      const wednesday = thisWeek("wednesday");
      await server.addEvent({
        summary: "Team sync",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
      });

      // Open Wednesday's "Team sync", choose "Edit entire series", change the
      // title to "Team sync (renamed)" and click "More details" — the full
      // editor shows the new title
      await app.openWeek(wednesday);
      const popover = await app.openEvent("Team sync", wednesday);
      await popover.edit("series");
      await popover.setTitle("Team sync (renamed)");
      const editor = await popover.moreDetails();
      await editor.expectTitle("Team sync (renamed)");

      // Press the browser's Back button — the popover shows "Team sync", not
      // the unsaved title
      await app.back();
      await popover.expectEditMenu();
      await popover.expectShows("Team sync");
      await popover.expectDoesNotShow("Team sync (renamed)");

      // Choose "Edit this occurrence" — the popover is editing
      await popover.chooseEditMode("occurrence");
      await popover.expectEditMode("occurrence");
      await popover.expectUpdateButton();

      // Back saves nothing
      await server.expectNoEvent("Team sync (renamed)");
      await server.expectEvent("Team sync", {
        exceptions: [],
      });
    },
  );
});
