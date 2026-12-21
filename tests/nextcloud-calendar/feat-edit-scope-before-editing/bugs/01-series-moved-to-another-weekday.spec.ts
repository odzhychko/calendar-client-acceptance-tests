import { expect, knownBug, nextWeek, test } from "../../fixtures.ts";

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
    async ({ server, user }) => {
      // Three Wednesdays from this week, stored as the "Repeat" dialog does
      const planning = await server.addEvent("Planning", {
        on: "wednesday",
        at: "10:00–11:00",
        repeats: "FREQ=WEEKLY;BYDAY=WE;COUNT=3",
      });

      await user.openWeek("wednesday");
      const popover = await user.editEvent(
        "Planning",
        "wednesday",
        "entire series",
      );
      await popover.setStartDate("thursday");

      // Click "Update" — "Planning" moves to Thursday
      await popover.update();
      await user.seesWeek({ thursday: "Planning 10:00–11:00" });

      // Go to next week — "Planning" is on Thursday
      await user.openWeek(nextWeek("wednesday"));
      await user.seesWeek({ [nextWeek("thursday")]: "Planning 10:00–11:00" });

      // Three Thursdays from this week
      await server.hasAsAdded(planning, {
        on: "thursday",
        times: 3,
        rrule: expect.not.stringContaining("BYDAY=WE"),
      });
    },
  );
});
