import { longDate, thisWeek } from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { knownBug } from "../../../support/known-bug.ts";
import { expect, test } from "../../fixtures.ts";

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
// resets the copy, not the series. Leaving with Back (see 07-02) is another.
// Opening another occurrence then shows the abandoned change, and saving it
// writes the whole calendar object, abandoned change included.
//
// New in the PR: before, edits were made to a copy of the opened occurrence,
// so the series itself only changed when saved.

test.describe("05 Series change left after Duplicate", () => {
  test(
    'Rename the series in "entire series", duplicate it and discard the copy, then change Thursday — the series keeps its title',
    knownBug(
      "branch",
      'A change made in "entire series" stays in the series when the editor is left without saving or discarding, and is saved with the next change',
    ),
    async ({ caldav, calendar, story }) => {
      // Every day from Monday to Friday this week
      const wednesday = thisWeek("wednesday");
      const thursday = thisWeek("thursday");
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
        'Open Wednesday\'s "Team sync", choose "Edit entire series" and change the title to "Team sync (renamed)"',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("series");
          await popover.title.fill("Team sync (renamed)");
          return popover;
        },
      );

      await story.step(
        'Click "Actions" › "Duplicate" — the popover shows an unsaved copy, "Team sync (renamed)"',
        async () => {
          await popover.duplicate();
          await expect(popover.saveButton).toBeVisible();
          await expect(popover.title).toHaveValue("Team sync (renamed)");
        },
      );

      await story.step(
        'Click outside the popover and discard the copy — every day still shows "Team sync"',
        async () => {
          await popover.clickOutside();
          await popover.discardChanges();
          await expect(popover.root).toBeHidden();
          await expect(calendar.event("Team sync")).toHaveCount(5);
        },
      );

      const thursdayPopover = await story.step(
        'Open Thursday\'s "Team sync", choose "Edit this occurrence" and set the location to "Room 2"',
        async () => {
          const thursdayPopover = await calendar.openEvent(
            "Team sync",
            thursday,
          );
          await thursdayPopover.startEditing("occurrence");
          await thursdayPopover.locationInput.fill("Room 2");
          return thursdayPopover;
        },
      );

      await story.step(
        'Click "Update" — only Thursday changes; every day is still called "Team sync"',
        async () => {
          await thursdayPopover.updateButton.click();
          // Thursday is now a changed occurrence, which offers two modes
          await expect(thursdayPopover.editMenuButton).toBeVisible();
          await thursdayPopover.close();
          await expect(calendar.event("Team sync (renamed)")).toHaveCount(0);
          await expect(calendar.event("Team sync")).toHaveCount(5);
          await expect(
            calendar.event("Team sync", thursday),
          ).toHaveAccessibleName(
            `Team sync, ${longDate(thursday)} at 2:00 PM to 3:00 PM`,
          );
        },
      );

      // The series keeps its title; Thursday got the location
      const stored = await caldav.findEvents("Team sync");
      expect(stored).toHaveLength(1);
      expect(stored[0]).not.toContain("Team sync (renamed)");
      const { exceptions } = splitEvent(stored[0]);
      expect(exceptions).toHaveLength(1);
      expect(exceptions[0]).toContain("LOCATION:Room 2");
    },
  );
});
