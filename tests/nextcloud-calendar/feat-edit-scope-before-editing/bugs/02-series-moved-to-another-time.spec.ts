import {
  icalDate,
  icalUtc,
  longDate,
  thisWeek,
} from "../../../support/dates.ts";
import { vevent } from "../../../support/ical.ts";
import { expect, test } from "../../fixtures.ts";

// Bug: moving a series to another time in "entire series" leaves what refers
// to its occurrences at the old time.
//
// iCalendar identifies an occurrence by its original start: a deleted
// occurrence by an EXDATE, a changed one by its RECURRENCE-ID, and the end of
// a series can be a point in time (UNTIL). calendar-js shifts all three when
// the start of a series is assigned (the startDate setter calls
// updateStartDateOfMasterItem); the PR description relies on it ("calendar-js
// moves existing exceptions with the series"). But the editor sets the fields
// of the start in place (changeStartDateMutation in
// src/store/calendarObjectInstance.js: startDate.hour = …), and in "entire
// series" it now edits the series' own VEVENT (beginEdit), so nothing is
// shifted:
// - a deleted occurrence comes back at the new time
// - a series that ends at the start of its last occurrence (UNTIL, as
//   Thunderbird and others write it) loses that occurrence when moved later
// - changed occurrences no longer match any occurrence, so saving asks to
//   remove them ("Remove modified occurrences?"): 03-03 fails because of this.
//
// The PR introduced the last one: before, "Update entire series" (only offered
// from the first occurrence) assigned the start to the series
// (baseComponent.startDate = …), which shifted the changed occurrences. The
// deleted occurrence and the end were not new: that code then copied EXDATE
// and RRULE back from the opened occurrence, unshifted. Both reproduce
// with calendar-js alone. Assigning the start in changeStartDateMutation
// would fix all three.

test.describe("02 Series moved to another time", () => {
  test('Move a series with a deleted occurrence to 3:00 PM in "entire series" — the deleted occurrence stays deleted', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week; Wednesday's occurrence was
    // deleted
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: monday,
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
        deletedOccurrences: [wednesday],
      }),
    );

    const popover = await story.step(
      'Open Monday\'s "Team sync" — Wednesday has none; choose "Edit entire series" and change the start time to 3:00 PM',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        await expect(calendar.event("Team sync")).toHaveCount(4);
        const popover = await calendar.openEvent("Team sync", monday);
        await popover.startEditing("series");
        await popover.setStartTime("15:00");
        return popover;
      },
    );

    await story.step(
      'Click "Update" — "Team sync" moves to 3:00 PM; Wednesday stays free',
      async () => {
        await popover.updateButton.click();
        await expect(calendar.event("Team sync", monday)).toHaveAccessibleName(
          `Team sync, ${longDate(monday)} at 3:00 PM to 4:00 PM`,
        );
        await expect(calendar.event("Team sync", wednesday)).toHaveCount(0);
        await expect(calendar.event("Team sync")).toHaveCount(4);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(monday)}T150000`,
    );
    expect(stored[0]).toContain(
      `EXDATE;TZID=Europe/Berlin:${icalDate(wednesday)}T150000`,
    );
  });

  test('Move a series that ends on Friday to 3:00 PM in "entire series" — it still ends on Friday', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week, until the start of Friday's
    // occurrence, as Thunderbird and other clients write the end of a series
    const monday = thisWeek("monday");
    const friday = thisWeek("friday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: monday,
        from: "14:00",
        to: "15:00",
        rrule: `FREQ=DAILY;UNTIL=${icalUtc(friday, "14:00")}`,
      }),
    );

    const popover = await story.step(
      'Open Monday\'s "Team sync" — it repeats until Friday; choose "Edit entire series" and change the start time to 3:00 PM',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        await expect(calendar.event("Team sync")).toHaveCount(5);
        const popover = await calendar.openEvent("Team sync", monday);
        await popover.startEditing("series");
        await popover.setStartTime("15:00");
        return popover;
      },
    );

    await story.step(
      'Click "Update" — "Team sync" moves to 3:00 PM, Friday included',
      async () => {
        await popover.updateButton.click();
        await expect(calendar.event("Team sync", monday)).toHaveAccessibleName(
          `Team sync, ${longDate(monday)} at 3:00 PM to 4:00 PM`,
        );
        await expect(calendar.event("Team sync", friday)).toHaveAccessibleName(
          `Team sync, ${longDate(friday)} at 3:00 PM to 4:00 PM`,
        );
        await expect(calendar.event("Team sync")).toHaveCount(5);
      },
    );

    // The end moves along with the start
    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain(
      `RRULE:FREQ=DAILY;UNTIL=${icalUtc(friday, "15:00")}`,
    );
  });
});
