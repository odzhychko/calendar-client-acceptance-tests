import { thisWeek } from "../../support/dates.ts";
import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("04 This occurrence", () => {
  test('04-01 Open a middle occurrence, choose "this occurrence", change a property, save — only that occurrence changes', async ({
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
    await popover.edit("occurrence");
    await popover.expectEditMode("occurrence");

    // Set the location "Room 2" and click "Update" — the popover closes
    await popover.setLocation("Room 2");
    await popover.update();
    await popover.expectClosed();

    // Open Wednesday's "Team sync" again — it has the location "Room 2"
    const again = await app.openEvent("Team sync", wednesday);
    await again.expectLocation("Room 2");
    await again.close();

    // Open Thursday's "Team sync" — it has no location
    const thursday = await app.openEvent("Team sync", thisWeek("thursday"));
    // Loaded, so that the missing location is not just not shown yet
    await thursday.expectEditMenu();
    await thursday.expectNoLocation();

    await server.expectEvent("Team sync", {
      location: undefined,
      exceptions: [
        { occurrence: { date: wednesday, time: "14:00" }, location: "Room 2" },
      ],
    });
  });

  test('04-02 Open the first occurrence, choose "this occurrence", change the title, save — only the first occurrence changes; the series keeps its start date', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const monday = thisWeek("monday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    // Open Monday's "Team sync", the first occurrence, and choose "Edit this
    // occurrence"
    await app.openWeek(monday);
    const popover = await app.openEvent("Team sync", monday);
    await popover.edit("occurrence");

    // Change the title to "Kick-off" and click "Update" — the popover closes
    await popover.setTitle("Kick-off");
    await popover.update();
    await popover.expectClosed();

    // Monday shows "Kick-off" at 2:00 PM, Tuesday to Friday "Team sync"
    await app.expectEvent("Kick-off", monday, {
      from: "14:00",
      to: "15:00",
    });
    await app.expectEventCount("Team sync", 4);

    await server.expectEvent("Team sync", {
      date: monday,
      from: "14:00",
      timeZone: "Europe/Berlin",
      summary: "Team sync",
      exceptions: [
        { occurrence: { date: monday, time: "14:00" }, summary: "Kick-off" },
      ],
    });
  });

  test('04-03 In "this occurrence", the recurrence and calendar pickers are read-only', async ({
    server,
    app,
  }) => {
    // A second calendar, so that the calendar picker could offer a choice
    await server.addCalendar("Work");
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

    // Open Wednesday's "Team sync" and choose "Edit this occurrence" — the
    // calendar and the recurrence cannot be changed
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("occurrence");
    await popover.expectEditing();
    await popover.expectCalendarLocked();
    await popover.expectRecurrence("Daily");
    await popover.expectRecurrenceLocked();

    // For comparison: close, open it again and choose "Edit entire series" —
    // both can be changed there
    await popover.close();
    const series = await app.openEvent("Team sync", wednesday);
    await series.edit("series");
    await series.expectCalendarChangeable();
    await series.expectRecurrenceChangeable();
  });

  test('04-04 Re-open an existing exception with "this occurrence", edit it again, save — just that exception updates', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week at 14:00; Wednesday's
    // occurrence was moved to 16:00 and renamed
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
    });

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync (moved)");
    await popover.edit("occurrence");
    await popover.expectTitle("Team sync (moved)");

    // Change the title to "Team sync with Anna" and click "Update" — the
    // popover closes
    await popover.setTitle("Team sync with Anna");
    await popover.update();
    await popover.expectClosed();

    // Wednesday shows "Team sync with Anna", still at 4:00 PM; the other days
    // "Team sync"
    await app.expectEvent("Team sync with Anna", wednesday, {
      from: "16:00",
      to: "17:00",
    });
    await app.expectEventCount("Team sync", 4);

    await server.expectEvent("Team sync", {
      summary: "Team sync",
      exceptions: [
        { summary: "Team sync with Anna", date: wednesday, from: "16:00" },
      ],
    });
  });
});
