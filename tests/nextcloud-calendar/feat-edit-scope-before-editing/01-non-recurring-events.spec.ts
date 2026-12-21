import { thisWeek } from "../../support/dates.ts";
import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("01 Non-recurring events", () => {
  test("01-01 Create a new event and save it — it appears correctly on the grid", async ({
    server,
    app,
  }) => {
    const wednesday = thisWeek("wednesday");

    // Click this Wednesday at 11:00 — the editor for a new event opens
    await app.openWeek(wednesday);
    const popover = await app.createEventAt(wednesday, "11:00");
    await popover.expectEditing();

    await popover.setTitle("Lunch");
    await popover.save();
    await popover.expectClosed();

    await app.expectEvent("Lunch", wednesday, {
      from: "11:00",
      to: "11:30",
    });

    await server.expectEvent("Lunch", {
      date: wednesday,
      from: "11:00",
      endDate: wednesday,
      to: "11:30",
      timeZone: "Europe/Berlin",
    });
  });

  test('01-02 Open an existing non-recurring event — the popover shows a plain "Edit" button; edit the title and save — it updates correctly', async ({
    server,
    app,
  }) => {
    const monday = thisWeek("monday");

    await server.addEvent({
      summary: "Dentist",
      date: monday,
      from: "10:00",
      to: "11:00",
    });

    await app.openWeek(monday);
    const popover = await app.openEvent("Dentist");

    await popover.expectPlainEditButton();

    // Click "Edit" — the editor opens directly
    await popover.edit();
    await popover.expectEditing();

    // Change the title and click "Update" — the popover closes; the grid shows
    // the new title
    await popover.setTitle("Dentist appointment");
    await popover.update();
    await popover.expectClosed();
    await app.expectEvent("Dentist appointment");

    // The event itself was renamed, not replaced by a new one
    await server.expectNoEvent("Dentist");
    await server.expectEvent("Dentist appointment", {
      summary: "Dentist appointment",
    });
  });

  test("01-03 Move a non-recurring event to a different calendar — it moves without duplicating", async ({
    server,
    app,
  }) => {
    const monday = thisWeek("monday");

    await server.addCalendar("Work");
    await server.addEvent({
      summary: "Dentist",
      date: monday,
      from: "10:00",
      to: "11:00",
      calendar: "Personal",
    });

    await app.openWeek(monday);
    const popover = await app.openEvent("Dentist");
    await popover.expectCalendar("Personal");
    await popover.edit();

    await popover.setCalendar("Work");
    await popover.expectCalendar("Work");

    // Click "Update" — the popover closes; the grid shows the event once
    await popover.update();
    await popover.expectClosed();
    await app.expectEventCount("Dentist", 1);

    // Open "Dentist" again — it is in "Work"
    const again = await app.openEvent("Dentist");
    await again.expectCalendar("Work");

    await server.expectNoEvent("Dentist", { calendar: "Personal" });
    await server.expectEvent("Dentist", {}, { calendar: "Work" });
  });

  test("01-04 Delete a non-recurring event — the single event disappears", async ({
    server,
    app,
  }) => {
    const monday = thisWeek("monday");

    await server.addEvent({
      summary: "Dentist",
      date: monday,
      from: "10:00",
      to: "11:00",
    });
    await server.addEvent({
      summary: "Gym",
      date: thisWeek("tuesday"),
      from: "18:00",
      to: "19:00",
    });

    await app.openWeek(monday);
    const popover = await app.openEvent("Dentist");

    await popover.delete();
    await popover.expectClosed();

    await app.expectNoEvent("Dentist");
    await app.expectEvent("Gym");

    await server.expectNoEvent("Dentist");
    await server.expectEvent("Gym", {});
  });
});
