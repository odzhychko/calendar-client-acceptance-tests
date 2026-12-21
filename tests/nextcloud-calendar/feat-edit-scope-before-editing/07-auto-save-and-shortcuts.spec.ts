import { thisWeek } from "../../support/dates.ts";
import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("07 Auto-save and shortcuts", () => {
  test('07-01 Edit an occurrence in the popover (any mode), then click outside it — "Discard changes?" appears', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("occurrence");
    await popover.expectEditMode("occurrence");
    await popover.setTitle("Team sync (remote)");

    // Click outside the popover — "Discard changes?" appears
    await popover.clickOutside();
    await popover.expectAskedToDiscardChanges();

    // Click "Discard" — the popover closes and every day still shows "Team
    // sync"
    await popover.discardChanges();
    await popover.expectClosed();
    await app.expectEventCount("Team sync", 5);
    await app.expectNoEvent("Team sync (remote)");

    await server.expectNoEvent("Team sync (remote)");
    await server.expectEvent("Team sync", { exceptions: [] });
  });

  test("07-02 In a recurring event, Ctrl+Enter saves in the chosen mode", async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("occurrence");
    await popover.expectEditMode("occurrence");
    await popover.setTitle("Team sync (remote)");

    // Press Ctrl+Enter — the popover closes; Wednesday shows "Team sync
    // (remote)", the other days "Team sync"
    await popover.saveWithShortcut();
    await popover.expectClosed();
    await app.expectEvent("Team sync (remote)", wednesday);
    await app.expectEventCount("Team sync", 4);

    await server.expectEvent("Team sync", {
      summary: "Team sync",
      exceptions: [
        {
          occurrence: { date: wednesday, time: "14:00" },
          summary: "Team sync (remote)",
        },
      ],
    });
  });
});
