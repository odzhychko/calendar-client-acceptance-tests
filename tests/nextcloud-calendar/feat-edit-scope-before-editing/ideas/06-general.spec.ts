import { thisWeek } from "../../../support/dates.ts";
import { test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("06 General", () => {
  test('All-day series: choose "this occurrence", change the title, save — only that day changes', async ({
    server,
    app,
  }) => {
    // All day, every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Office day",
      date: thisWeek("monday"),
      allDay: true,
      rrule: "FREQ=DAILY;COUNT=5",
    });

    // Open Wednesday's "Office day", choose "Edit this occurrence", change the
    // title to "Remote day" and click "Update" — the popover closes
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Office day", wednesday);
    await popover.edit("occurrence");
    await popover.expectEditMode("occurrence");
    await popover.setTitle("Remote day");
    await popover.update();
    await popover.expectClosed();

    // Wednesday is "Remote day", the other days "Office day"
    await app.expectEvent("Remote day", wednesday);
    await app.expectEventCount("Office day", 4);

    // The changed occurrence is a whole day: a date without a time
    await server.expectEvent("Office day", {
      exceptions: [
        {
          occurrence: { date: wednesday, time: undefined },
          summary: "Remote day",
        },
      ],
    });
  });

  test('All-day series: choose "entire series", change the title, save — every day changes', async ({
    server,
    app,
  }) => {
    // All day, every day from Monday to Friday this week
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Office day",
      date: monday,
      allDay: true,
      rrule: "FREQ=DAILY;COUNT=5",
    });

    // Open Wednesday's "Office day", choose "Edit entire series", change the
    // title to "Remote day" and click "Update" — the popover closes
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Office day", wednesday);
    await popover.edit("series");
    await popover.expectEditMode("series");
    await popover.setTitle("Remote day");
    await popover.update();
    await popover.expectClosed();

    // Every day is "Remote day"
    await app.expectEventCount("Remote day", 5);
    await app.expectNoEvent("Office day");

    await server.expectNoEvent("Office day");
    await server.expectEvent("Remote day", {
      date: monday,
      allDay: true,
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [],
    });
  });

  test("Non-recurring event: change the time and the location, save — both are saved", async ({
    server,
    app,
  }) => {
    // A single event on Wednesday
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Dentist",
      date: wednesday,
      from: "10:00",
      to: "11:00",
    });

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Dentist");
    await popover.edit();
    await popover.setStartTime("11:00");
    await popover.setLocation("Main Street 1");

    // Click "Update" — "Dentist" is at 11:00 AM
    await popover.update();
    await app.expectEvent("Dentist", wednesday, {
      from: "11:00",
      to: "12:00",
    });

    await server.expectEvent("Dentist", {
      date: wednesday,
      from: "11:00",
      timeZone: "Europe/Berlin",
      location: "Main Street 1",
    });
  });
});
