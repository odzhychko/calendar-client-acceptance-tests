import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("05 This and future", () => {
  test('05-01 Open a middle occurrence, choose "this and future", change a property, save — the original series ends before that date and a new series starts there with the change; both stay in the original calendar', async ({
    server,
    user,
  }) => {
    // A second calendar, to check that nothing ends up there
    await server.addCalendar("Work");
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      calendar: "Personal",
    });

    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this and future",
    );
    await popover.showsEditMode("this and future");

    // Change the title to "Team sync (new format)" and click "Update" — the
    // editor closes
    await popover.setTitle("Team sync (new format)");
    await popover.update();

    await user.seesWeek({
      "monday–tuesday": "Team sync 14:00–15:00",
      "wednesday–friday": "Team sync (new format) 14:00–15:00",
    });

    // Two series in "Personal": the original one now repeats until just
    // before Wednesday's occurrence (Wednesday 13:59:59), and a new one starts
    // on Wednesday
    await server.hasAsAdded(teamSync, {
      daily: "monday–tuesday",
      times: undefined,
    });
    await server.has("Team sync (new format)", {
      daily: "wednesday–friday",
      at: "14:00–15:00",
      timeZone: "Europe/Berlin",
    });
    await server.hasNoEvents({ calendar: "Work" });
  });

  test('05-02 In "this and future", the recurrence can be edited and the calendar picker is read-only', async ({
    server,
    user,
  }) => {
    // A second calendar, so that the calendar picker could offer a choice
    await server.addCalendar("Work");
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // The calendar cannot be changed
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this and future",
    );
    await popover.hasCalendarLocked();

    // Click the recurrence's "Edit" — the "Repeat event" dialog opens
    await popover.openRecurrenceEditor();

    // Let it end after 2 occurrences and click "Set repetition" — the editor
    // shows the new recurrence
    await popover.setOccurrences(2);
    await popover.showsRecurrence("2 times");
  });
});
