import { test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("06 General", () => {
  test('All-day series: choose "this occurrence", change the title, save — only that day changes', async ({
    server,
    user,
  }) => {
    const officeDay = await server.addEvent("Office day", {
      daily: "monday–friday",
      at: "all day",
    });

    // Open Wednesday's "Office day", choose "Edit this occurrence", change the
    // title to "Remote day" and click "Update" — the popover closes
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Office day",
      "wednesday",
      "this occurrence",
    );
    await popover.showsEditMode("this occurrence");
    await popover.setTitle("Remote day");
    await popover.update();

    // Wednesday is "Remote day", the other days "Office day"
    await user.seesWeek({
      "monday–friday": "Office day all day",
      wednesday: "Remote day all day",
    });

    // The changed occurrence is a whole day: a date without a time
    await server.hasAsAdded(officeDay, {
      changed: {
        wednesday: { title: "Remote day", at: "all day" },
      },
    });
  });

  test('All-day series: choose "entire series", change the title, save — every day changes', async ({
    server,
    user,
  }) => {
    const officeDay = await server.addEvent("Office day", {
      daily: "monday–friday",
      at: "all day",
    });

    // Open Wednesday's "Office day", choose "Edit entire series", change the
    // title to "Remote day" and click "Update" — the popover closes
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Office day",
      "wednesday",
      "entire series",
    );
    await popover.showsEditMode("entire series");
    await popover.setTitle("Remote day");
    await popover.update();

    // Every day is "Remote day"
    await user.seesWeek({ "monday–friday": "Remote day all day" });

    await server.hasNo("Office day");
    await server.hasAsAdded(officeDay, { title: "Remote day" });
  });

  test("Non-recurring event: change the time and the location, save — both are saved", async ({
    server,
    user,
  }) => {
    const dentist = await server.addEvent("Dentist", {
      on: "wednesday",
      at: "10:00–11:00",
    });

    await user.openWeek("wednesday");
    const popover = await user.editEvent("Dentist", "wednesday");
    await popover.setStartTime("11:00");
    await popover.setLocation("Main Street 1");

    // Click "Update" — the popover closes; "Dentist" is at 11:00 AM
    await popover.update();
    await user.seesWeek({ wednesday: "Dentist 11:00–12:00" });

    await server.hasAsAdded(dentist, {
      at: "11:00–12:00",
      location: "Main Street 1",
    });
  });
});
