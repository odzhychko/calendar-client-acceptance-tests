import { icalUtc, thisWeek } from "../../../support/dates.ts";
import { test } from "../../fixtures.ts";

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
//   remove them ("Remove modified occurrences?"): the first test here, and
//   the reason 03-03 failed.
//
// The PR introduced the last one: before, "Update entire series" (only offered
// from the first occurrence) assigned the start to the series
// (baseComponent.startDate = …), which shifted the changed occurrences. The
// deleted occurrence and the end were not new: that code then copied EXDATE
// and RRULE back from the opened occurrence, unshifted. Both reproduce
// with calendar-js alone. Assigning the start in changeStartDateMutation
// would fix all three.
//
// Fixed on the branch by ddf829b ("keep recurrence exceptions when moving the
// start of a series"): changeStartDateMutation now calls
// updateStartDateOfMasterItem itself after changing the start of a series.

test.describe("02 Series moved to another time", () => {
  test('Move a series with a changed occurrence to 3:00 PM in "entire series" — the changed occurrence stays, without asking', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week at 14:00; Thursday's
    // occurrence was moved to 16:00 and renamed
    const monday = thisWeek("monday");
    const thursday = thisWeek("thursday");
    await server.addEvent({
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
    });

    // Thursday's is "Team sync (moved)" at 4:00 PM
    await app.openWeek(monday);
    await app.expectEvent("Team sync (moved)", thursday, {
      from: "16:00",
      to: "17:00",
    });
    const popover = await app.openEvent("Team sync", monday);
    await popover.edit("series");
    await popover.setStartTime("15:00");

    // Click "Update" — it saves without asking to remove changed occurrences,
    // and the popover closes
    await popover.update();
    // The popover closes as the occurrence it was opened on (Monday at
    // 14:00) moved; the question would keep it open
    await popover.expectClosed();
    await popover.expectNotAskedToRemoveModifiedOccurrences();

    // "Team sync" is at 3:00 PM; Thursday's "Team sync (moved)" keeps 4:00 PM
    await app.expectEvent("Team sync", monday, {
      from: "15:00",
      to: "16:00",
    });
    await app.expectEvent("Team sync (moved)", thursday, {
      from: "16:00",
      to: "17:00",
    });
    await app.expectNoEvent("Team sync", thursday);

    // The changed occurrence still refers to Thursday's occurrence, now at 15:00
    await server.expectEvent("Team sync", {
      exceptions: [{ occurrence: { date: thursday, time: "15:00" } }],
    });
  });

  test('Move a series with a deleted occurrence to 3:00 PM in "entire series" — the deleted occurrence stays deleted', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week; Wednesday's occurrence was
    // deleted
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      deletedOccurrences: [wednesday],
    });

    // Wednesday has no "Team sync"
    await app.openWeek(monday);
    await app.expectEventCount("Team sync", 4);
    const popover = await app.openEvent("Team sync", monday);
    await popover.edit("series");
    await popover.setStartTime("15:00");

    // Click "Update" — "Team sync" moves to 3:00 PM; Wednesday stays free
    await popover.update();
    await app.expectEvent("Team sync", monday, {
      from: "15:00",
      to: "16:00",
    });
    await app.expectNoEvent("Team sync", wednesday);
    await app.expectEventCount("Team sync", 4);

    await server.expectEvent("Team sync", {
      date: monday,
      from: "15:00",
      timeZone: "Europe/Berlin",
      deletedOccurrences: [{ date: wednesday, time: "15:00" }],
    });
  });

  test('Move a series that ends on Friday to 3:00 PM in "entire series" — it still ends on Friday', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week, until the start of Friday's
    // occurrence, as Thunderbird and other clients write the end of a series
    const monday = thisWeek("monday");
    const friday = thisWeek("friday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: `FREQ=DAILY;UNTIL=${icalUtc(friday, "14:00")}`,
    });

    // "Team sync" repeats until Friday
    await app.openWeek(monday);
    await app.expectEventCount("Team sync", 5);
    const popover = await app.openEvent("Team sync", monday);
    await popover.edit("series");
    await popover.setStartTime("15:00");

    // Click "Update" — "Team sync" moves to 3:00 PM, Friday included
    await popover.update();
    await app.expectEvent("Team sync", monday, {
      from: "15:00",
      to: "16:00",
    });
    await app.expectEvent("Team sync", friday, {
      from: "15:00",
      to: "16:00",
    });
    await app.expectEventCount("Team sync", 5);

    // The end moves along with the start
    await server.expectEvent("Team sync", {
      rrule: `FREQ=DAILY;UNTIL=${icalUtc(friday, "15:00")}`,
    });
  });
});
