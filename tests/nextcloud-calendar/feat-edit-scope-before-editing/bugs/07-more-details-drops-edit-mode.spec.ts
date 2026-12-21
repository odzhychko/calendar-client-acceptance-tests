import { thisWeek } from "../../../support/dates.ts";
import { test } from "../../fixtures.ts";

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
// also failed 08-03 and the "More details" cases in ideas/04.
//
// Fixed on the branch by e89a954 ("fixup! feat(editor): choose the recurrence
// edit mode before editing"), which restores the early return. That brought
// back bugs/04.

test.describe("07 More details drops the edit mode", () => {
  test('Choose "entire series" in the popover, change the title, click "More details" — the full editor keeps the mode and the new title', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("series");
    await popover.setTitle("Team sync (new format)");

    // Click "More details" — the full editor is in "entire series" and shows
    // "Team sync (new format)"
    const editor = await popover.moreDetails();
    await editor.expectEditMode("series");
    await editor.expectTitle("Team sync (new format)");
    await editor.expectNoEditMenu();

    // Click "Update" — the editor closes; all five days show "Team sync (new
    // format)"
    await editor.update();
    await editor.expectClosed();
    await app.expectEventCount("Team sync (new format)", 5);

    await server.expectEvent("Team sync (new format)", {
      exceptions: [],
    });
  });
});
