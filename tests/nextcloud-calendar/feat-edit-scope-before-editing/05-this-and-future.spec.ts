import { thisWeek } from "../../support/dates.ts";
import { expect, test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("05 This and future", () => {
  test('05-01 Open a middle occurrence, choose "this and future", change a property, save — the original series ends before that date and a new series starts there with the change; both stay in the original calendar', async ({
    server,
    app,
  }) => {
    // A second calendar, to check that nothing ends up there
    await server.addCalendar("Work");
    // Every day from Monday to Friday this week, in "Personal"
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      calendar: "Personal",
    });

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("future");
    await popover.expectEditMode("future");

    // Change the title to "Team sync (new format)" and click "Update" — the
    // editor closes
    await popover.setTitle("Team sync (new format)");
    await popover.update();
    await popover.expectClosed();

    // Wednesday to Friday show "Team sync (new format)", Monday and Tuesday
    // still "Team sync"
    await app.expectEvent("Team sync (new format)", wednesday, {
      from: "14:00",
      to: "15:00",
    });
    await app.expectEventCount("Team sync (new format)", 3);
    await app.expectEventCount("Team sync", 2);

    // Two series in "Personal": the original one ending before Wednesday, and
    // a new one starting on Wednesday
    await server.expectEvent("Team sync", {
      rrule: expect.stringMatching(/^FREQ=DAILY;UNTIL=\d{8}T\d{6}Z$/),
    });
    await server.expectEvent("Team sync (new format)", {
      date: wednesday,
      from: "14:00",
      timeZone: "Europe/Berlin",
      rrule: expect.stringMatching(/^FREQ=DAILY/),
    });
    await server.expectEventCount(0, { calendar: "Work" });
  });

  test('05-02 In "this and future", the recurrence can be edited and the calendar picker is read-only', async ({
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

    // Open Wednesday's "Team sync" and choose "Edit this and future
    // occurrences" — the calendar cannot be changed
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("future");
    await popover.expectCalendarLocked();

    // Click the recurrence's "Edit" — the "Repeat event" dialog opens
    await popover.openRecurrenceEditor();

    // Let it end after 2 occurrences and click "Set repetition" — the editor
    // shows the new recurrence
    await popover.setOccurrences(2);
    await popover.expectRecurrence("2 times");
  });
});
