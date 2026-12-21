import { test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("04 Full editor", () => {
  test('Choose "this and future" in the popover, click "More details", change the title and click "Update" — the series is split from that occurrence', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Wednesday's "Team sync", choose "Edit this and future occurrences"
    // and click "More details" — the full editor opens in that mode
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this and future",
    );
    const editor = await popover.moreDetails();
    await editor.showsEditMode("this and future");

    // Change the title to "Team sync (new format)" and click "Update" —
    // Wednesday to Friday are "Team sync (new format)", Monday and Tuesday
    // "Team sync"
    await editor.setTitle("Team sync (new format)");
    await editor.update();
    await user.seesWeek({
      "monday–tuesday": "Team sync 14:00–15:00",
      "wednesday–friday": "Team sync (new format) 14:00–15:00",
    });

    // The series now ends before Wednesday, where the new one starts
    await server.hasAsAdded(teamSync, {
      daily: "monday–tuesday",
      times: undefined,
    });
    await server.has("Team sync (new format)", {
      on: "wednesday",
      at: "14:00",
      timeZone: "Europe/Berlin",
    });
  });

  test('Choose "this occurrence" in the popover, click "More details", change the title and click "Update" — only that occurrence changes', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Wednesday's "Team sync", choose "Edit this occurrence" and click
    // "More details" — the full editor opens in that mode
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this occurrence",
    );
    const editor = await popover.moreDetails();
    await editor.showsEditMode("this occurrence");

    // Change the title to "Team sync (remote)" and click "Update" — Wednesday
    // is "Team sync (remote)", the other days "Team sync"
    await editor.setTitle("Team sync (remote)");
    await editor.update();
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      wednesday: "Team sync (remote) 14:00–15:00",
    });

    await server.hasAsAdded(teamSync, {
      changed: {
        "wednesday 14:00": { title: "Team sync (remote)" },
      },
    });
  });

  test('Close the full editor with unsaved changes — "Discard changes?" appears; discarding saves nothing', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });
    // Calendar settings → "Simple event editor" off
    await user.turnOffSimpleEditor();

    await user.openWeek("wednesday");
    const editor = await user.openEventInFullEditor("Team sync", "wednesday");
    await editor.edit("this occurrence");
    await editor.setTitle("Team sync (remote)");

    // Click "×" in the top right corner — "Discard changes?" appears
    await editor.clickClose();
    await editor.asksToDiscardChanges();

    // Click "Discard" — the editor closes; every day is still "Team sync"
    await editor.discardChanges();
    await editor.isClosed();
    await user.seesWeek({ "monday–friday": "Team sync 14:00–15:00" });

    await server.hasAsAdded(teamSync);
  });
});
