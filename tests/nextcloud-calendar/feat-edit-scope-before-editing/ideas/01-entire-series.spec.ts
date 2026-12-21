import { test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("01 Entire series", () => {
  test('Change the time of a series without changed occurrences in "entire series" — every occurrence moves, without any warning', async ({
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
    await popover.setStartTime("15:00");

    // Click "Update" — it saves without any warning, the popover closes; every
    // "Team sync" moves to 3:00 PM, Monday included
    await popover.update();
    await popover.doesNotAskToRemoveModifiedOccurrences();
    await user.seesWeek({ "monday–friday": "Team sync 15:00–16:00" });

    await server.hasAsAdded(teamSync, { at: "15:00–16:00" });
  });

  test('Extend a series with a changed occurrence from 5 to 7 occurrences in "entire series" — no "Remove modified occurrences?"; the changed occurrence stays', async ({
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

    await user.openWeek("monday");
    const popover = await user.editEvent(
      "Team sync",
      "monday",
      "entire series",
    );
    await popover.endRecurrenceAfter(7);
    await popover.showsRecurrence("7 times");

    // Click "Update" — saved without asking, the popover closes (a question
    // would keep it open); Saturday has a "Team sync" too, and Wednesday's
    // "Team sync (moved)" stays
    await popover.update();
    await popover.doesNotAskToRemoveModifiedOccurrences();
    await user.seesWeek({
      "monday–saturday": "Team sync 14:00–15:00",
      wednesday: "Team sync (moved) 16:00–17:00",
    });

    // The 7th occurrence is on Sunday, in the next week
    await server.hasAsAdded(teamSync, {
      on: "monday",
      repeats: "daily",
      times: 7,
    });
  });

  test('"Cancel" in "Remove modified occurrences?", then click outside the popover — "Discard changes?" appears; discarding saves nothing', async ({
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

    await user.openWeek("monday");
    const popover = await user.editEvent(
      "Team sync",
      "monday",
      "entire series",
    );
    await popover.endRecurrenceAfter(2);

    // Click "Update", then "Cancel" in "Remove modified occurrences?" — the
    // popover keeps editing
    await popover.clickUpdate();
    await popover.cancelRemovingModifiedOccurrences();
    await popover.hasUpdateButton();

    // Click outside the popover — "Discard changes?" appears
    await popover.clickOutside();
    await popover.asksToDiscardChanges();

    // Click "Discard" — the popover closes; Thursday's "Team sync (moved)" and
    // the other four days are unchanged
    await popover.discardChanges();
    await popover.isClosed();
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      thursday: "Team sync (moved) 16:00–17:00",
    });

    await server.hasAsAdded(teamSync);
  });

  test("Open a changed occurrence and choose \"entire series\" — the editor shows the series' title and the first occurrence's date and time", async ({
    server,
    user,
  }) => {
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: {
        wednesday: { at: "16:00–17:00", title: "Team sync (moved)" },
      },
    });

    // Open Wednesday's "Team sync (moved)" and choose "Edit entire series" —
    // the title is "Team sync", the start Monday at 2:00 PM
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync (moved)",
      "wednesday",
      "entire series",
    );
    await popover.showsEditMode("entire series");
    await popover.showsTitle("Team sync");
    await popover.showsStartDate("monday");
    await popover.showsStartTime("14:00");
  });

  test('Open a changed occurrence, choose "entire series" and another calendar — the whole series moves, with the changed occurrence', async ({
    server,
    user,
  }) => {
    await server.addCalendar("Work");
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: {
        wednesday: { at: "16:00–17:00", title: "Team sync (moved)" },
      },
      calendar: "Personal",
    });

    // Open Wednesday's "Team sync (moved)", choose "Edit entire series", choose
    // the calendar "Work" and click "Update" — the popover closes; "Team sync"
    // four times, "Team sync (moved)" once
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync (moved)",
      "wednesday",
      "entire series",
    );
    await popover.setCalendar("Work");
    await popover.update();
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      wednesday: "Team sync (moved) 16:00–17:00",
    });

    // Open "Team sync (moved)" again — it is in "Work"
    const again = await user.openEvent("Team sync (moved)");
    await again.showsCalendar("Work");

    await server.hasNo("Team sync", { calendar: "Personal" });
    await server.has(
      "Team sync",
      {
        daily: "monday–friday",
        at: "14:00–15:00",
        changed: {
          wednesday: { title: "Team sync (moved)", at: "16:00–17:00" },
        },
      },
      { calendar: "Work" },
    );
  });

  // https://github.com/nextcloud/calendar/issues/6201: after deleting the
  // first occurrence, renaming the series from the new first occurrence failed
  // with "Failed to save event"
  test('Delete Monday, the first occurrence, then rename the series from Tuesday in "entire series" — every remaining day gets the new title', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Monday's "Team sync", the first occurrence, and click "Actions" ›
    // "Delete this occurrence" — Monday disappears
    await user.openWeek("monday");
    const first = await user.openEvent("Team sync", "monday");
    await first.delete("this occurrence");
    await first.isClosed();
    await user.seesWeek({ "tuesday–friday": "Team sync 14:00–15:00" });

    // Open Tuesday's "Team sync", now the first occurrence, and click "Edit" —
    // the menu offers "this occurrence" and "entire series" only
    const popover = await user.openEvent("Team sync", "tuesday");
    await popover.openEditMenu();
    await popover.offersEditModes(["this occurrence", "entire series"]);

    await popover.edit("entire series");
    await popover.showsEditMode("entire series");
    await popover.setTitle("Daily sync");

    // Click "Update" — the popover closes; Tuesday to Friday are "Daily sync";
    // Monday stays deleted
    await popover.update();
    await user.seesWeek({ "tuesday–friday": "Daily sync 14:00–15:00" });

    // The series got the new title and still starts on Monday, which stays
    // deleted
    await server.hasAsAdded(teamSync, {
      title: "Daily sync",
      deleted: ["monday"],
    });
  });
});
