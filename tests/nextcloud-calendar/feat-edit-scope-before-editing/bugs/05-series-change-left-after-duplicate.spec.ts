import { thisWeek } from "../../../support/dates.ts";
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
    app,
  }) => {
    // Every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    const thursday = thisWeek("thursday");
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
    await popover.setTitle("Team sync (renamed)");

    // Click "Actions" › "Duplicate" — the popover shows an unsaved copy, "Team
    // sync (renamed)"
    await popover.duplicate();
    await popover.expectSaveButton();
    await popover.expectTitle("Team sync (renamed)");

    // Click outside the popover and discard the copy — every day still shows
    // "Team sync"
    await popover.clickOutside();
    await popover.discardChanges();
    await popover.expectClosed();
    await app.expectEventCount("Team sync", 5);

    const thursdayPopover = await app.openEvent("Team sync", thursday);
    await thursdayPopover.edit("occurrence");
    await thursdayPopover.setLocation("Room 2");

    // Click "Update" — the popover closes; only Thursday changes; every day is
    // still called "Team sync"
    await thursdayPopover.update();
    await thursdayPopover.expectClosed();
    await app.expectNoEvent("Team sync (renamed)");
    await app.expectEventCount("Team sync", 5);
    await app.expectEvent("Team sync", thursday, {
      from: "14:00",
      to: "15:00",
    });

    // The series keeps its title; Thursday got the location
    await server.expectEvent("Team sync", {
      summary: "Team sync",
      exceptions: [{ summary: "Team sync", location: "Room 2" }],
    });
  });
});
