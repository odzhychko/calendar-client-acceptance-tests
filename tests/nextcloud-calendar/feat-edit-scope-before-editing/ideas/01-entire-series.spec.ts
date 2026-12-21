import { thisWeek } from "../../../support/dates.ts";
import { expect, test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("01 Entire series", () => {
  test('Change the time of a series without changed occurrences in "entire series" — every occurrence moves, without any warning', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
    const friday = thisWeek("friday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("series");
    await popover.setStartTime("15:00");

    // Click "Update" — every "Team sync" moves to 3:00 PM, Monday included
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
    await popover.expectNotAskedToRemoveModifiedOccurrences();

    await server.expectEvent("Team sync", {
      date: monday,
      from: "15:00",
      timeZone: "Europe/Berlin",
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [],
    });
  });

  test('Extend a series with a changed occurrence from 5 to 7 occurrences in "entire series" — no "Remove modified occurrences?"; the changed occurrence stays', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week; Wednesday's occurrence was
    // moved to 16:00 and renamed
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [
        {
          occurrence: wednesday,
          from: "16:00",
          to: "17:00",
          summary: "Team sync (moved)",
        },
      ],
    });

    await app.openWeek(monday);
    const popover = await app.openEvent("Team sync", monday);
    await popover.edit("series");
    await popover.endRecurrenceAfter(7);
    await popover.expectRecurrence("7 times");

    // Click "Update" — saved without asking, the popover closes; Saturday has a
    // "Team sync" too, and Wednesday's "Team sync (moved)" stays
    await popover.update();
    // A question would keep the popover open
    await popover.expectClosed();
    await popover.expectNotAskedToRemoveModifiedOccurrences();
    await app.expectEvent("Team sync", thisWeek("saturday"));
    await app.expectEvent("Team sync (moved)", wednesday);

    await server.expectEvent("Team sync", {
      rrule: "FREQ=DAILY;COUNT=7",
      exceptions: [{ summary: "Team sync (moved)" }],
    });
  });

  test('"Cancel" in "Remove modified occurrences?", then click outside the popover — "Discard changes?" appears; discarding saves nothing', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week; Thursday's occurrence was
    // moved to 16:00 and renamed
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

    await app.openWeek(monday);
    const popover = await app.openEvent("Team sync", monday);
    await popover.edit("series");
    await popover.endRecurrenceAfter(2);

    // Click "Update", then "Cancel" in "Remove modified occurrences?" — the
    // popover keeps editing
    await popover.update();
    await popover.cancelRemovingModifiedOccurrences();
    await popover.expectUpdateButton();

    // Click outside the popover — "Discard changes?" appears
    await popover.clickOutside();
    await popover.expectAskedToDiscardChanges();

    // Click "Discard" — the popover closes; Thursday's "Team sync (moved)" and
    // the other four days are unchanged
    await popover.discardChanges();
    await popover.expectClosed();
    await app.expectEvent("Team sync (moved)", thursday);
    await app.expectEventCount("Team sync", 4);

    await server.expectEvent("Team sync", {
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [{}],
    });
  });

  test("Open a changed occurrence and choose \"entire series\" — the editor shows the series' title and the first occurrence's date and time", async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week; Wednesday's occurrence was
    // moved to 16:00 and renamed
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [
        {
          occurrence: wednesday,
          from: "16:00",
          to: "17:00",
          summary: "Team sync (moved)",
        },
      ],
    });

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync (moved)");

    // Choose "Edit entire series" — the title is "Team sync", the start Monday
    // at 2:00 PM
    await popover.edit("series");
    await popover.expectEditMode("series");
    await popover.expectTitle("Team sync");
    await popover.expectStartDate(monday);
    await popover.expectStartTime("14:00");
  });

  test('Open a changed occurrence, choose "entire series" and another calendar — the whole series moves, with the changed occurrence', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week, in "Personal"; Wednesday's
    // occurrence was moved to 16:00 and renamed
    await server.addCalendar("Work");
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [
        {
          occurrence: wednesday,
          from: "16:00",
          to: "17:00",
          summary: "Team sync (moved)",
        },
      ],
      calendar: "Personal",
    });

    // Open Wednesday's "Team sync (moved)", choose "Edit entire series", choose
    // the calendar "Work" and click "Update" — the popover closes; "Team sync"
    // four times, "Team sync (moved)" once
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync (moved)");
    await popover.edit("series");
    await popover.setCalendar("Work");
    await popover.update();
    await popover.expectClosed();
    await app.expectEventCount("Team sync", 4);
    await app.expectEventCount("Team sync (moved)", 1);

    // Open "Team sync (moved)" again — it is in "Work"
    const again = await app.openEvent("Team sync (moved)");
    await again.expectCalendar("Work");

    await server.expectNoEvent("Team sync", { calendar: "Personal" });
    await server.expectEvent(
      "Team sync",
      { exceptions: [{}] },
      { calendar: "Work" },
    );
  });

  // https://github.com/nextcloud/calendar/issues/6201: after deleting the
  // first occurrence, renaming the series from the new first occurrence failed
  // with "Failed to save event"
  test('Delete Monday, the first occurrence, then rename the series from Tuesday in "entire series" — every remaining day gets the new title', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const monday = thisWeek("monday");
    const tuesday = thisWeek("tuesday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    // Open Monday's "Team sync", the first occurrence, and click "Actions" ›
    // "Delete this occurrence" — Monday disappears
    await app.openWeek(monday);
    const first = await app.openEvent("Team sync", monday);
    await first.delete("occurrence");
    await first.expectClosed();
    await app.expectNoEvent("Team sync", monday);
    await app.expectEventCount("Team sync", 4);

    // Open Tuesday's "Team sync", now the first occurrence, and click "Edit" —
    // the menu offers "this occurrence" and "entire series" only
    const popover = await app.openEvent("Team sync", tuesday);
    await popover.openEditMenu();
    await popover.expectEditModeChoices(["occurrence", "series"]);

    await popover.edit("series");
    await popover.expectEditMode("series");
    await popover.setTitle("Daily sync");

    // Click "Update" — the popover closes; Tuesday to Friday are "Daily sync";
    // Monday stays deleted
    await popover.update();
    await popover.expectClosed();
    await app.expectEventCount("Daily sync", 4);
    await app.expectNoEvent("Team sync");
    await app.expectNoEvent("Daily sync", monday);

    // The series got the new title and still starts on Monday, which stays
    // deleted
    await server.expectEvent("Daily sync", {
      date: monday,
      from: "14:00",
      timeZone: "Europe/Berlin",
      rrule: "FREQ=DAILY;COUNT=5",
      deletedOccurrences: expect.arrayContaining([
        { date: monday, time: "14:00" },
      ]),
    });
  });
});
