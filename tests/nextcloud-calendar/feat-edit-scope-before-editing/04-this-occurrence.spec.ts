import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("04 This occurrence", () => {
  test('04-01 Open a middle occurrence, choose "this occurrence", change a property, save — only that occurrence changes', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this occurrence",
    );
    await popover.showsEditMode("this occurrence");

    // Set the location "Room 2" and click "Update" — the popover closes
    await popover.setLocation("Room 2");
    await popover.update();

    // Open Wednesday's "Team sync" again — it has the location "Room 2"
    const again = await user.openEvent("Team sync", "wednesday");
    await again.showsLocation("Room 2");
    await again.close();

    // Open Thursday's "Team sync" — it has no location
    const thursday = await user.openEvent("Team sync", "thursday");
    // Loaded, so that the missing location is not just not shown yet
    await thursday.hasEditMenu();
    await thursday.showsNoLocation();

    await server.hasAsAdded(teamSync, {
      changed: { "wednesday 14:00": { location: "Room 2" } },
    });
  });

  test('04-02 Open the first occurrence, choose "this occurrence", change the title, save — only the first occurrence changes; the series keeps its start date', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Monday's "Team sync", the first occurrence, and choose "Edit this
    // occurrence"
    await user.openWeek("monday");
    const popover = await user.editEvent(
      "Team sync",
      "monday",
      "this occurrence",
    );

    // Change the title to "Kick-off" and click "Update" — the popover closes
    await popover.setTitle("Kick-off");
    await popover.update();

    // Monday shows "Kick-off" at 2:00 PM, Tuesday to Friday "Team sync"
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      monday: "Kick-off 14:00–15:00",
    });

    // The series still starts on Monday, the occurrence there is renamed
    await server.hasAsAdded(teamSync, {
      changed: { "monday 14:00": { title: "Kick-off" } },
    });
  });

  test('04-03 In "this occurrence", the recurrence and calendar pickers are read-only', async ({
    server,
    user,
  }) => {
    // A second calendar, so that the calendar picker could offer a choice
    await server.addCalendar("Work");
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });
    await user.openWeek("wednesday");

    // The calendar and the recurrence cannot be changed
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this occurrence",
    );
    await popover.isEditing();
    await popover.hasCalendarLocked();
    await popover.showsRecurrence("Daily");
    await popover.hasRecurrenceLocked();

    // For comparison: close, and edit it again in "entire series" — both can
    // be changed there
    await popover.close();
    const series = await user.editEvent(
      "Team sync",
      "wednesday",
      "entire series",
    );
    await series.hasCalendarChangeable();
    await series.hasRecurrenceChangeable();
  });

  test('04-04 Re-open an existing exception with "this occurrence", edit it again, save — just that exception updates', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: {
        wednesday: { at: "16:00–17:00", title: "Team sync (moved)" },
      },
    });

    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync (moved)",
      "wednesday",
      "this occurrence",
    );
    await popover.showsTitle("Team sync (moved)");

    // Change the title to "Team sync with Anna" and click "Update" — the
    // popover closes
    await popover.setTitle("Team sync with Anna");
    await popover.update();

    // Wednesday shows "Team sync with Anna", still at 4:00 PM; the other days
    // "Team sync"
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      wednesday: "Team sync with Anna 16:00–17:00",
    });

    await server.hasAsAdded(teamSync, {
      changed: {
        wednesday: {
          title: "Team sync with Anna",
          on: "wednesday",
          at: "16:00–17:00",
        },
      },
    });
  });
});
