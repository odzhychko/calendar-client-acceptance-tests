import { addDays, icalDate, thisWeek } from "../../../support/dates.ts";
import { vevent } from "../../../support/ical.ts";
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
    async ({ caldav, calendar, story }) => {
      // Three Wednesdays from this week, stored as the "Repeat" dialog does
      const wednesday = thisWeek("wednesday");
      const thursday = addDays(wednesday, 1);
      await caldav.putEvent(
        vevent({
          summary: "Planning",
          date: wednesday,
          from: "10:00",
          to: "11:00",
          rrule: "FREQ=WEEKLY;BYDAY=WE;COUNT=3",
        }),
      );

      const popover = await story.step(
        'Open "Planning" this Wednesday, choose "Edit entire series" and change the start date to Thursday',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Planning");
          await popover.startEditing("series");
          await popover.setStartDate(thursday);
          return popover;
        },
      );

      await story.step(
        'Click "Update" — "Planning" moves to Thursday',
        async () => {
          await popover.updateButton.click();
          await expect(calendar.event("Planning", thursday)).toBeVisible();
          await expect(calendar.event("Planning", wednesday)).toHaveCount(0);
        },
      );

      await story.step(
        'Go to next week — "Planning" is on Thursday',
        async () => {
          await calendar.goto("timeGridWeek", addDays(wednesday, 7));
          await expect(
            calendar.event("Planning", addDays(thursday, 7)),
          ).toBeVisible();
          await expect(calendar.event("Planning")).toHaveCount(1);
        },
      );

      const stored = await caldav.findEvents("Planning");
      expect(stored).toHaveLength(1);
      expect(stored[0]).toContain(
        `DTSTART;TZID=Europe/Berlin:${icalDate(thursday)}T100000`,
      );
      expect(stored[0]).not.toContain("BYDAY=WE");
    },
  );
});
