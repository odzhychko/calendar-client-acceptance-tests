import { test } from "../../fixtures.ts";

// Bug: a change made in "entire series" and then abandoned stays in the
// series, in the browser, and is saved along with the next change to the
// event, e.g. to another occurrence in "this occurrence".
//
// In "entire series" the PR edits the series' own VEVENT (beginEdit in
// src/store/calendarObjectInstance.js), which is part of the calendar object
// the calendar keeps for the grid. Discarding resets that object to the
// stored data (cancel in src/mixins/EditorMixin.js), but leaving the editor
// any other way leaves the change in it. "Duplicate" (duplicateEvent) is one
// way: the popover switches to the unsaved copy, and discarding the copy
// resets the copy, not the series. Leaving with Back is another.
// Opening another occurrence then shows the abandoned change, and saving it
// writes the whole calendar object, abandoned change included.
//
// New in the PR: before, edits were made to a copy of the opened occurrence,
// so the series itself only changed when saved.
//
// Fixed on the branch by c6a0813 ("discard unsaved series changes when
// leaving the editor"): discardUnfinishedEdit resets the calendar object when
// another event is loaded, a new one is created or duplicated, or the editor
// is closed.

test.describe("05 Series change left after Duplicate", () => {
  test('Rename the series in "entire series", duplicate it and discard the copy, then change Thursday — the series keeps its title', async ({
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
    await popover.setTitle("Team sync (renamed)");

    // Click "Actions" › "Duplicate" — the popover shows an unsaved copy, "Team
    // sync (renamed)"
    await popover.duplicate();
    await popover.hasSaveButton();
    await popover.showsTitle("Team sync (renamed)");

    // Click outside the popover and discard the copy — every day still shows
    // "Team sync"
    await popover.clickOutside();
    await popover.discardChanges();
    await popover.isClosed();
    await user.seesTimes("Team sync", 5);

    const thursdayPopover = await user.editEvent(
      "Team sync",
      "thursday",
      "this occurrence",
    );
    await thursdayPopover.setLocation("Room 2");

    // Click "Update" — the popover closes; only Thursday changes; every day is
    // still called "Team sync"
    await thursdayPopover.update();
    await user.seesWeek({ "monday–friday": "Team sync 14:00–15:00" });

    // The series keeps its title; Thursday got the location
    await server.hasAsAdded(teamSync, {
      changed: { thursday: { title: "Team sync", location: "Room 2" } },
    });
  });
});
