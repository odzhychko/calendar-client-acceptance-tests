import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("07 Auto-save and shortcuts", () => {
  test('07-01 Edit an occurrence in the popover (any mode), then click outside it — "Discard changes?" appears', async ({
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
    await popover.setTitle("Team sync (remote)");

    // Click outside the popover — "Discard changes?" appears
    await popover.clickOutside();
    await popover.asksToDiscardChanges();

    // Click "Discard" — the popover closes and every day still shows "Team
    // sync"
    await popover.discardChanges();
    await popover.isClosed();
    await user.seesWeek({ "monday–friday": "Team sync 14:00–15:00" });

    await server.hasNo("Team sync (remote)");
    await server.hasAsAdded(teamSync);
  });

  test("07-02 In a recurring event, Ctrl+Enter saves in the chosen mode", async ({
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
    await popover.setTitle("Team sync (remote)");

    // Press Ctrl+Enter — the popover closes; Wednesday shows "Team sync
    // (remote)", the other days "Team sync"
    await popover.saveWithShortcut();
    await popover.isClosed();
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
});
