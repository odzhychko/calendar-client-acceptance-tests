import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("01 Non-recurring events", () => {
  test("01-01 Create a new event and save it — it appears correctly on the grid", async ({
    server,
    user,
  }) => {
    // Click this Wednesday at 11:00 — the editor for a new event opens
    await user.openWeek("wednesday");
    const popover = await user.createEventAt("wednesday", "11:00");
    await popover.isEditing();

    await popover.setTitle("Lunch");
    await popover.save();
    await popover.isClosed();

    await user.seesWeek({ wednesday: "Lunch 11:00–11:30" });

    await server.has("Lunch", {
      on: "wednesday",
      at: "11:00–11:30",
      ends: undefined,
      timeZone: "Europe/Berlin",
    });
  });

  test('01-02 Open an existing non-recurring event — the popover shows a plain "Edit" button; edit the title and save — it updates correctly', async ({
    server,
    user,
  }) => {
    const dentist = await server.addEvent("Dentist", {
      on: "monday",
      at: "10:00–11:00",
    });

    await user.openWeek("monday");
    const popover = await user.openEvent("Dentist");

    await popover.hasPlainEditButton();

    // Click "Edit" — the editor opens directly
    await popover.edit();
    await popover.isEditing();

    // Change the title and click "Update" — the popover closes; the grid shows
    // the new title
    await popover.setTitle("Dentist appointment");
    await popover.update();
    await user.seesWeek({ monday: "Dentist appointment 10:00–11:00" });

    // The event itself was renamed, not replaced by a new one
    await server.hasNo("Dentist");
    await server.hasAsAdded(dentist, { title: "Dentist appointment" });
  });

  test("01-03 Move a non-recurring event to a different calendar — it moves without duplicating", async ({
    server,
    user,
  }) => {
    await server.addCalendar("Work");
    await server.addEvent("Dentist", {
      on: "monday",
      at: "10:00–11:00",
      calendar: "Personal",
    });

    await user.openWeek("monday");
    const popover = await user.openEvent("Dentist");
    await popover.showsCalendar("Personal");
    await popover.edit();

    await popover.setCalendar("Work");
    await popover.showsCalendar("Work");

    // Click "Update" — the popover closes; the grid shows the event once
    await popover.update();
    await user.seesWeek({ monday: "Dentist 10:00–11:00" });

    // Open "Dentist" again — it is in "Work"
    const again = await user.openEvent("Dentist");
    await again.showsCalendar("Work");

    await server.hasNo("Dentist", { calendar: "Personal" });
    await server.has(
      "Dentist",
      { on: "monday", at: "10:00–11:00" },
      { calendar: "Work" },
    );
  });

  test("01-04 Delete a non-recurring event — the single event disappears", async ({
    server,
    user,
  }) => {
    await server.addEvent("Dentist", { on: "monday", at: "10:00–11:00" });
    const gym = await server.addEvent("Gym", {
      on: "tuesday",
      at: "18:00–19:00",
    });

    await user.openWeek("monday");
    const popover = await user.openEvent("Dentist");

    await popover.delete();
    await popover.isClosed();

    await user.seesWeek({ tuesday: "Gym 18:00–19:00" });

    await server.hasNo("Dentist");
    await server.hasAsAdded(gym);
  });
});
