import { thisWeek } from "../../support/dates.ts";
import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("03 Entire series", () => {
  test('03-01 Open a middle occurrence, choose "entire series", change a non-date property (e.g. location), save — the change applies to the whole series', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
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
    await popover.expectEditMode("series");

    // Set the location "Room 1" and click "Update" — the popover closes
    await popover.setLocation("Room 1");
    await popover.update();
    await popover.expectClosed();

    // Open Friday's "Team sync" — it has the location "Room 1"
    const friday = await app.openEvent("Team sync", thisWeek("friday"));
    await friday.expectLocation("Room 1");

    await server.expectEvent("Team sync", {
      location: "Room 1",
      exceptions: [],
    });
  });

  test('03-02 Choose "entire series" — the editor shows the series\' first occurrence date, and the hint says dates refer to the first occurrence', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);

    // Choose "Edit entire series" — the editor shows the first occurrence, on
    // Monday, and says dates refer to it
    await popover.edit("series");
    await popover.expectStartDate(monday);
    await popover.expectEditMode("series");
  });

  test('03-03 In "entire series", change the time, save — the whole series moves, past occurrences included, without any warning; an existing exception keeps its own time and title', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week at 14:00; Thursday's
    // occurrence was moved to 16:00 and renamed
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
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

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("series");

    await popover.setStartTime("10:00");
    await popover.expectStartTime("10:00");

    // Click "Update" — it saves without any warning, and the popover closes
    await popover.update();
    // The popover closes as the occurrence it was opened on (Wednesday
    // at 14:00) moved; a warning would keep it open
    await popover.expectClosed();
    await popover.expectNotAskedToRemoveModifiedOccurrences();

    // "Team sync" is at 10:00 every day, Monday included; Thursday's "Team sync
    // (moved)" keeps 4:00 PM
    await app.expectEvent("Team sync", monday, {
      from: "10:00",
      to: "11:00",
    });
    await app.expectEvent("Team sync", wednesday, {
      from: "10:00",
      to: "11:00",
    });
    await app.expectEvent("Team sync (moved)", thursday, {
      from: "16:00",
      to: "17:00",
    });

    await server.expectEvent("Team sync", {
      date: monday,
      from: "10:00",
      timeZone: "Europe/Berlin",
      exceptions: [
        { summary: "Team sync (moved)", date: thursday, from: "16:00" },
      ],
    });
  });

  test('03-04 In "entire series", change the recurrence so an existing exception no longer fits — "Remove modified occurrences?" appears; Cancel keeps the editor open with nothing saved; Save removes the exception', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week at 14:00; Thursday's
    // occurrence was moved to 16:00 and renamed
    const monday = thisWeek("monday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [
        {
          occurrence: thisWeek("thursday"),
          from: "16:00",
          to: "17:00",
          summary: "Team sync (moved)",
        },
      ],
    });

    // Open Monday's "Team sync", the first occurrence, and choose "Edit entire
    // series"
    await app.openWeek(monday);
    const popover = await app.openEvent("Team sync", monday);
    await popover.edit("series");

    // Let the recurrence end after 2 occurrences — Thursday's modified
    // occurrence no longer fits
    await popover.endRecurrenceAfter(2);
    await popover.expectRecurrence("2 times");

    // Click "Update" — "Remove modified occurrences?" appears
    await popover.update();
    await popover.expectAskedToRemoveModifiedOccurrences(1);

    // Click "Cancel" — the editor stays open with the changes
    await popover.cancelRemovingModifiedOccurrences();
    await popover.expectUpdateButton();
    await popover.expectRecurrence("2 times");

    await server.expectEvent("Team sync", {
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [{}],
    });

    // Click "Update" again and confirm with "Save" — the popover closes
    await popover.update();
    await popover.confirmRemovingModifiedOccurrences();
    await popover.expectClosed();

    // "Team sync" is left on Monday and Tuesday; Thursday's "Team sync (moved)"
    // is gone
    await app.expectEventCount("Team sync", 2);
    await app.expectNoEvent("Team sync (moved)");

    await server.expectEvent("Team sync", {
      rrule: "FREQ=DAILY;COUNT=2",
      exceptions: [],
    });
  });

  test('03-05 Move the series to another calendar in "entire series" — the whole series moves, no duplicates left behind', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week, in "Personal"; Thursday's
    // occurrence was moved to 16:00
    await server.addCalendar("Work");
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [
        { occurrence: thisWeek("thursday"), from: "16:00", to: "17:00" },
      ],
      calendar: "Personal",
    });

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("series");

    // Choose the calendar "Work" and click "Update" — the popover closes; "Team
    // sync" shows once a day, five times
    await popover.setCalendar("Work");
    await popover.update();
    await popover.expectClosed();
    await app.expectEventCount("Team sync", 5);

    // Open Wednesday's "Team sync" again — it is in "Work"
    const again = await app.openEvent("Team sync", wednesday);
    await again.expectCalendar("Work");

    await server.expectNoEvent("Team sync", { calendar: "Personal" });
    await server.expectEvent(
      "Team sync",
      { rrule: "FREQ=DAILY;COUNT=5", exceptions: [{}] },
      { calendar: "Work" },
    );
  });

  test('03-06 Open an existing exception, choose "entire series", change the title, save — the series changes', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week at 14:00; Thursday's
    // occurrence was moved to 16:00 and renamed
    const thursday = thisWeek("thursday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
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

    // Open Thursday's "Team sync (moved)" and choose "Edit entire series" — the
    // editor shows the series' title
    await app.openWeek(thursday);
    const popover = await app.openEvent("Team sync (moved)");
    await popover.edit("series");
    await popover.expectEditMode("series");
    await popover.expectTitle("Team sync");

    // Change the title to "Daily sync" and click "Update" — the popover closes
    await popover.setTitle("Daily sync");
    await popover.update();
    await popover.expectClosed();

    // Monday, Tuesday, Wednesday and Friday show "Daily sync"
    await app.expectEventCount("Daily sync", 4);

    await server.expectEvent("Daily sync", {
      summary: "Daily sync",
    });
  });
});
