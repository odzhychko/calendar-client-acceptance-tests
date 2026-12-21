import { thisWeek } from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { knownBug } from "../../../support/known-bug.ts";
import { expect, test } from "../../fixtures.ts";
import { editModeHints } from "../../pages/EventPopover.ts";

// Bug: after choosing an edit mode in the popover, "More details" opens the
// full editor read-only, with the "Edit" menu, as if no mode had been chosen.
// What was changed in the popover is gone: neither shown nor saved.
//
// The full editor loads its occurrence with
// getCalendarObjectInstanceByObjectIdAndRecurrenceId
// (src/store/calendarObjectInstance.js). It used to return early for the
// occurrence already open, so the full editor took over the popover's
// instance, mode and changes. Since 8fd58df ("allow editing an occurrence
// again after leaving its editor", the fix for bugs/04) it returns early only
// while no mode is chosen. Otherwise it calls discardUnfinishedEdit (added in
// c6a0813), which resets the calendar-object to its server state when the
// instance has changes, and loads the occurrence anew, which sets editMode
// back to null (setCalendarObjectInstanceForExistingEvent). "More details"
// (showMore in src/views/EditSimple.vue) neither saves nor passes the mode
// on: it relied on that early return.
//
// New in the branch's second version: 8fd58df changed the early return. It
// also fails 08-03 and the "More details" cases in ideas/04.

test.describe("07 More details drops the edit mode", () => {
  test(
    'Choose "entire series" in the popover, change the title, click "More details" — the full editor keeps the mode and the new title',
    knownBug(
      "branch",
      'After choosing a mode in the popover, "More details" opens the full editor read-only and drops the changes made in the popover',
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
        'Open Wednesday\'s "Team sync", choose "Edit entire series" and change the title to "Team sync (new format)"',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("series");
          await popover.title.fill("Team sync (new format)");
          return popover;
        },
      );

      const editor = await story.step(
        'Click "More details" — the full editor is in "entire series" and shows "Team sync (new format)"',
        async () => {
          const editor = await popover.moreDetails();
          await expect(editor.editModeHint).toHaveText(editModeHints.series);
          await expect(editor.title).toHaveValue("Team sync (new format)");
          await expect(editor.editMenuButton).toBeHidden();
          return editor;
        },
      );

      await story.step(
        'Click "Update" — the editor closes; all five days show "Team sync (new format)"',
        async () => {
          await editor.updateButton.click();
          await expect(editor.root).toBeHidden();
          await expect(calendar.event("Team sync (new format)")).toHaveCount(5);
        },
      );

      const stored = await caldav.findEvents("Team sync (new format)");
      expect(stored).toHaveLength(1);
      expect(splitEvent(stored[0]).exceptions).toHaveLength(0);
    },
  );
});
