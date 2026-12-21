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
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "entire series",
    );
    await popover.setTitle("Team sync (new format)");

    // Click "More details" — the full editor is in "entire series" and shows
    // "Team sync (new format)"
    const editor = await popover.moreDetails();
    await editor.showsEditMode("entire series");
    await editor.showsTitle("Team sync (new format)");
    await editor.hasNoEditMenu();

    // Click "Update" — the editor closes; all five days show "Team sync (new
    // format)"
    await editor.update();
    await user.seesWeek({
      "monday–friday": "Team sync (new format) 14:00–15:00",
    });

    await server.hasAsAdded(teamSync, { title: "Team sync (new format)" });
  });
});
