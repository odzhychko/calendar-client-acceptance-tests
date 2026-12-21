import { thisWeek } from "../../../support/dates.ts";
import { expect, test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("04 Full editor", () => {
  test('Choose "this and future" in the popover, click "More details", change the title and click "Update" — the series is split from that occurrence', async ({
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

    // Open Wednesday's "Team sync", choose "Edit this and future occurrences"
    // and click "More details" — the full editor opens in that mode
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("future");
    const editor = await popover.moreDetails();
    await editor.expectEditMode("future");

    // Change the title to "Team sync (new format)" and click "Update" —
    // Wednesday to Friday are "Team sync (new format)", Monday and Tuesday
    // "Team sync"
    await editor.setTitle("Team sync (new format)");
    await editor.update();
    await editor.expectClosed();
    await app.expectEventCount("Team sync (new format)", 3);
    await app.expectEventCount("Team sync", 2);

    await server.expectEvent("Team sync", {
      rrule: expect.stringMatching(/^FREQ=DAILY;UNTIL=\d{8}T\d{6}Z$/),
    });
    await server.expectEvent("Team sync (new format)", {
      date: wednesday,
      from: "14:00",
      timeZone: "Europe/Berlin",
    });
  });

  test('Choose "this occurrence" in the popover, click "More details", change the title and click "Update" — only that occurrence changes', async ({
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

    // Open Wednesday's "Team sync", choose "Edit this occurrence" and click
    // "More details" — the full editor opens in that mode
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("occurrence");
    const editor = await popover.moreDetails();
    await editor.expectEditMode("occurrence");

    // Change the title to "Team sync (remote)" and click "Update" — Wednesday
    // is "Team sync (remote)", the other days "Team sync"
    await editor.setTitle("Team sync (remote)");
    await editor.update();
    await editor.expectClosed();
    await app.expectEvent("Team sync (remote)", wednesday);
    await app.expectEventCount("Team sync", 4);

    await server.expectEvent("Team sync", {
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [
        {
          occurrence: { date: wednesday, time: "14:00" },
          summary: "Team sync (remote)",
        },
      ],
    });
  });

  test('Close the full editor with unsaved changes — "Discard changes?" appears; discarding saves nothing', async ({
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
    // Calendar settings → "Simple event editor" off
    await app.turnOffSimpleEditor();

    await app.openWeek(wednesday);
    const editor = await app.openEventInFullEditor("Team sync", wednesday);
    await editor.edit("occurrence");
    await editor.setTitle("Team sync (remote)");

    // Click "×" in the top right corner — "Discard changes?" appears
    await editor.clickClose();
    await editor.expectAskedToDiscardChanges();

    // Click "Discard" — the editor closes; every day is still "Team sync"
    await editor.discardChanges();
    await editor.expectClosed();
    await app.expectEventCount("Team sync", 5);
    await app.expectNoEvent("Team sync (remote)");

    await server.expectEvent("Team sync", { exceptions: [] });
  });
});
