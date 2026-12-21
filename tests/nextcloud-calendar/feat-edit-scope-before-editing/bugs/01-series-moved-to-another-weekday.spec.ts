import { addDays, thisWeek } from "../../../support/dates.ts";
import { knownBug } from "../../../support/known-bug.ts";
import { expect, test } from "../../fixtures.ts";

// Bug: moving a weekly series to another weekday in "entire series" loses it.
//
// The "Repeat" dialog stores a weekly series with its weekday
// ("FREQ=WEEKLY;BYDAY=WE", see exploratory/03). Changing the start date in
// "entire series" changes only DTSTART (changeStartDate in
// src/store/calendarObjectInstance.js), so the start no longer fits BYDAY: the
// series shows neither on the new start date nor on the old weekday that week,
// and stays on Wednesdays afterwards. Not new in the PR (main does the same),
// but the PR makes date changes in "entire series" a feature ("Dates refer to
// the first occurrence"). Weekly, as the weekday matters.

test.describe("01 Series moved to another weekday", () => {
  test(
    'Move a weekly series from Wednesday to Thursday in "entire series" — it repeats on Thursdays',
    knownBug(
      "base",
      "Moving a series to another weekday keeps its weekdays (BYDAY), so it still repeats on the old one",
    ),
    async ({ server, app }) => {
      // Three Wednesdays from this week, stored as the "Repeat" dialog does
      const wednesday = thisWeek("wednesday");
      const thursday = addDays(wednesday, 1);
      await server.addEvent({
        summary: "Planning",
        date: wednesday,
        from: "10:00",
        to: "11:00",
        rrule: "FREQ=WEEKLY;BYDAY=WE;COUNT=3",
      });

      await app.openWeek(wednesday);
      const popover = await app.openEvent("Planning");
      await popover.edit("series");
      await popover.setStartDate(thursday);

      // Click "Update" — "Planning" moves to Thursday
      await popover.update();
      await app.expectEvent("Planning", thursday);
      await app.expectNoEvent("Planning", wednesday);

      // Go to next week — "Planning" is on Thursday
      await app.openWeek(addDays(wednesday, 7));
      await app.expectEvent("Planning", addDays(thursday, 7));
      await app.expectEventCount("Planning", 1);

      await server.expectEvent("Planning", {
        date: thursday,
        from: "10:00",
        timeZone: "Europe/Berlin",
        rrule: expect.not.stringContaining("BYDAY=WE"),
      });
    },
  );
});
