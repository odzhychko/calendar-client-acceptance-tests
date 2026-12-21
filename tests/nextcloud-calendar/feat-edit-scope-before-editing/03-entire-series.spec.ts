import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("03 Entire series", () => {
  test('03-01 Open a middle occurrence, choose "entire series", change a non-date property (e.g. location), save — the change applies to the whole series', async ({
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
      "entire series",
    );
    await popover.showsEditMode("entire series");

    // Set the location "Room 1" and click "Update" — the popover closes
    await popover.setLocation("Room 1");
    await popover.update();

    // Open Friday's "Team sync" — it has the location "Room 1"
    const friday = await user.openEvent("Team sync", "friday");
    await friday.showsLocation("Room 1");

    await server.hasAsAdded(teamSync, { location: "Room 1" });
  });

  test('03-02 Choose "entire series" — the editor shows the series\' first occurrence date, and the hint says dates refer to the first occurrence', async ({
    server,
    user,
  }) => {
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Wednesday's "Team sync" and choose "Edit entire series" — the
    // editor shows the first occurrence, on Monday, and says dates refer to it
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "entire series",
    );
    await popover.showsStartDate("monday");
    await popover.showsEditMode("entire series");
  });

  test('03-03 In "entire series", change the time, save — the whole series moves, past occurrences included, without any warning; an existing exception keeps its own time and title', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: {
        thursday: { at: "16:00–17:00", title: "Team sync (moved)" },
      },
    });

    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "entire series",
    );

    await popover.setStartTime("10:00");
    await popover.showsStartTime("10:00");

    // Click "Update" — it saves without any warning: the popover closes as the
    // occurrence it was opened on (Wednesday at 14:00) moved; a warning would
    // keep it open
    await popover.update();
    await popover.doesNotAskToRemoveModifiedOccurrences();

    // "Team sync" is at 10:00 every day, Monday included; Thursday's "Team sync
    // (moved)" keeps 4:00 PM
    await user.seesWeek({
      "monday–friday": "Team sync 10:00–11:00",
      thursday: "Team sync (moved) 16:00–17:00",
    });

    // Thursday's changed occurrence now replaces the occurrence at 10:00
    await server.hasAsAdded(teamSync, {
      at: "10:00–11:00",
      changed: {
        thursday: {
          title: "Team sync (moved)",
          on: "thursday",
          at: "16:00–17:00",
        },
      },
    });
  });

  test('03-04 In "entire series", change the recurrence so an existing exception no longer fits — "Remove modified occurrences?" appears; Cancel keeps the editor open with nothing saved; Save removes the exception', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: {
        thursday: { at: "16:00–17:00", title: "Team sync (moved)" },
      },
    });

    // Open Monday's "Team sync", the first occurrence, and choose "Edit entire
    // series"
    await user.openWeek("monday");
    const popover = await user.editEvent(
      "Team sync",
      "monday",
      "entire series",
    );

    // Let the recurrence end after 2 occurrences — Thursday's modified
    // occurrence no longer fits
    await popover.endRecurrenceAfter(2);
    await popover.showsRecurrence("2 times");

    // Click "Update" — "Remove modified occurrences?" appears
    await popover.clickUpdate();
    await popover.asksToRemoveModifiedOccurrences(1);

    // Click "Cancel" — the editor stays open with the changes, nothing is saved
    await popover.cancelRemovingModifiedOccurrences();
    await popover.hasUpdateButton();
    await popover.showsRecurrence("2 times");
    await server.hasAsAdded(teamSync);

    // Click "Update" again and confirm with "Save" — the popover closes
    await popover.clickUpdate();
    await popover.confirmRemovingModifiedOccurrences();
    await popover.isClosed();

    // "Team sync" is left on Monday and Tuesday; Thursday's "Team sync (moved)"
    // is gone
    await user.seesWeek({ "monday–tuesday": "Team sync 14:00–15:00" });

    await server.hasAsAdded(teamSync, { daily: "monday–tuesday", changed: {} });
  });

  test('03-05 Move the series to another calendar in "entire series" — the whole series moves, no duplicates left behind', async ({
    server,
    user,
  }) => {
    await server.addCalendar("Work");
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: { thursday: { at: "16:00–17:00" } },
      calendar: "Personal",
    });

    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "entire series",
    );

    // Choose the calendar "Work" and click "Update" — the popover closes; "Team
    // sync" shows once a day
    await popover.setCalendar("Work");
    await popover.update();
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      thursday: "Team sync 16:00–17:00",
    });

    // Open Wednesday's "Team sync" again — it is in "Work"
    const again = await user.openEvent("Team sync", "wednesday");
    await again.showsCalendar("Work");

    await server.hasNo("Team sync", { calendar: "Personal" });
    await server.has(
      "Team sync",
      {
        daily: "monday–friday",
        at: "14:00–15:00",
        changed: { thursday: { at: "16:00–17:00" } },
      },
      { calendar: "Work" },
    );
  });

  test('03-06 Open an existing exception, choose "entire series", change the title, save — the series changes', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: {
        thursday: { at: "16:00–17:00", title: "Team sync (moved)" },
      },
    });

    // Open Thursday's "Team sync (moved)" and choose "Edit entire series" — the
    // editor shows the series' title
    await user.openWeek("thursday");
    const popover = await user.editEvent(
      "Team sync (moved)",
      "thursday",
      "entire series",
    );
    await popover.showsEditMode("entire series");
    await popover.showsTitle("Team sync");

    // Change the title to "Daily sync" and click "Update" — the popover closes
    await popover.setTitle("Daily sync");
    await popover.update();

    // Monday, Tuesday, Wednesday and Friday show "Daily sync"; Thursday keeps
    // its own title (passing series changes on to changed occurrences is a
    // follow-up of the PR)
    await user.seesWeek({
      "monday–friday": "Daily sync 14:00–15:00",
      thursday: "Team sync (moved) 16:00–17:00",
    });

    await server.hasAsAdded(teamSync, { title: "Daily sync" });
  });
});
