import { icalDate, longDate, thisWeek } from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { knownBug } from "../../../support/known-bug.ts";
import { expect, test } from "../../fixtures.ts";

// Bug: changing the time zone of a series in "entire series" leaves what
// refers to its occurrences at the old time, like bugs/02 did for a new time.
//
// The time zone picker keeps the wall-clock time and changes the time zone
// (changeStartTimezoneMutation in src/store/calendarObjectInstance.js:
// startDate.replaceTimezone), so 14:00 Berlin becomes 14:00 London, an hour
// later. In "entire series" the PR edits the series' own VEVENT, and nothing
// moves its changed occurrences (RECURRENCE-ID) and deleted occurrences
// (EXDATE) along. 028bc03 ("keep recurrence exceptions when moving the start
// of a series") fixed that for a new time by calling
// updateStartDateOfMasterItem in changeStartDateMutation, not here:
// - changed occurrences no longer match any occurrence, so saving asks to
//   remove them ("1 modified occurrence no longer matches the new
//   recurrence", although the recurrence did not change)
// - a deleted occurrence comes back at the new time
//
// The changed occurrence is new in the PR: before, "Update entire series"
// (only offered from the first occurrence) assigned the start to the series
// (baseComponent.startDate = …), which moved changed occurrences along. The
// deleted occurrence is not new: that code then copied EXDATE back from the
// opened occurrence, unmoved (see bugs/02).

test.describe("08 Series moved to another time zone", () => {
  test(
    'Change the time zone of a series with a changed occurrence to London in "entire series" — the changed occurrence stays, without asking',
    knownBug(
      "branch",
      "Changing the time zone of a series does not move its changed occurrences along, so saving asks to remove them",
    ),
    async ({ caldav, calendar, story }) => {
      // Every day from Monday to Friday this week at 14:00 Berlin time;
      // Thursday's occurrence was moved to 16:00 and renamed
      const monday = thisWeek("monday");
      const wednesday = thisWeek("wednesday");
      const thursday = thisWeek("thursday");
      await caldav.putEvent(
        vevent({
          summary: "Team sync",
          date: monday,
          from: "14:00",
          to: "15:00",
          rrule: "FREQ=DAILY;COUNT=5",
          exceptions: [
            {
              occurrence: thursday,
              from: "16:00",
              to: "17:00",
              summary: "Team sync (moved)",
            },
          ],
        }),
      );

      const popover = await story.step(
        'Open Wednesday\'s "Team sync", choose "Edit entire series" and change the time zone to London — the time stays 2:00 PM',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("series");
          await popover.setTimeZone("London");
          await expect(popover.startTime).toHaveValue("2:00 PM");
          return popover;
        },
      );

      await story.step(
        'Click "Update" — it saves without asking to remove changed occurrences, and the popover closes',
        async () => {
          await popover.updateButton.click();
          // The question would keep the popover open
          await expect(popover.root).toBeHidden();
          await expect(popover.removeModifiedOccurrencesDialog).toBeHidden();
        },
      );

      await story.step(
        '"Team sync" is at 3:00 PM Berlin time (2:00 PM in London); Thursday\'s "Team sync (moved)" keeps 4:00 PM',
        async () => {
          await expect(
            calendar.event("Team sync", monday),
          ).toHaveAccessibleName(
            `Team sync, ${longDate(monday)} at 3:00 PM to 4:00 PM`,
          );
          await expect(
            calendar.event("Team sync (moved)", thursday),
          ).toHaveAccessibleName(
            `Team sync (moved), ${longDate(thursday)} at 4:00 PM to 5:00 PM`,
          );
          await expect(calendar.event("Team sync", thursday)).toHaveCount(0);
        },
      );

      const stored = await caldav.findEvents("Team sync");
      expect(stored).toHaveLength(1);
      const { series, exceptions } = splitEvent(stored[0]);
      expect(series).toContain(
        `DTSTART;TZID=Europe/London:${icalDate(monday)}T140000`,
      );
      expect(exceptions).toHaveLength(1);
      expect(exceptions[0]).toContain("SUMMARY:Team sync (moved)");
      expect(exceptions[0]).toContain(
        `DTSTART;TZID=Europe/Berlin:${icalDate(thursday)}T160000`,
      );
    },
  );

  test(
    'Change the time zone of a series with a deleted occurrence to London in "entire series" — the deleted occurrence stays deleted',
    knownBug(
      "base",
      "Changing the time zone of a series keeps its deleted occurrences (EXDATE) at the old time, so they come back",
    ),
    async ({ caldav, calendar, story }) => {
      // Every day from Monday to Friday this week at 14:00 Berlin time;
      // Tuesday's occurrence was deleted
      const monday = thisWeek("monday");
      const tuesday = thisWeek("tuesday");
      const wednesday = thisWeek("wednesday");
      await caldav.putEvent(
        vevent({
          summary: "Team sync",
          date: monday,
          from: "14:00",
          to: "15:00",
          rrule: "FREQ=DAILY;COUNT=5",
          deletedOccurrences: [tuesday],
        }),
      );

      const popover = await story.step(
        'Open Wednesday\'s "Team sync" — Tuesday is free; choose "Edit entire series" and change the time zone to London',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          await expect(calendar.event("Team sync", tuesday)).toHaveCount(0);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("series");
          await popover.setTimeZone("London");
          return popover;
        },
      );

      await story.step(
        'Click "Update" — the popover closes; "Team sync" is at 3:00 PM Berlin time on four days; Tuesday stays free',
        async () => {
          await popover.updateButton.click();
          await expect(popover.root).toBeHidden();
          await expect(
            calendar.event("Team sync", wednesday),
          ).toHaveAccessibleName(
            `Team sync, ${longDate(wednesday)} at 3:00 PM to 4:00 PM`,
          );
          await expect(calendar.event("Team sync", tuesday)).toHaveCount(0);
          await expect(calendar.event("Team sync")).toHaveCount(4);
        },
      );

      // The deleted occurrence moved along: 14:00 London is 15:00 Berlin
      const [stored] = await caldav.findEvents("Team sync");
      expect(stored).toContain(
        `DTSTART;TZID=Europe/London:${icalDate(monday)}T140000`,
      );
      expect(stored).toMatch(
        new RegExp(
          `^EXDATE;TZID=Europe/(London:${icalDate(tuesday)}T140000|Berlin:${icalDate(tuesday)}T150000)\\r?$`,
          "m",
        ),
      );
    },
  );
});
