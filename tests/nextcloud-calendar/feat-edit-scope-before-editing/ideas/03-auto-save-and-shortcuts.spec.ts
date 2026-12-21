import { thisWeek } from "../../../support/dates.ts";
import { test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("03 Auto-save and shortcuts", () => {
  test('"Cancel" in "Discard changes?" — the popover keeps editing, with the changes', async ({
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

    // Open Wednesday's "Team sync", choose "Edit this occurrence", change the
    // title to "Team sync (remote)" and click outside the popover — "Discard
    // changes?" appears
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("occurrence");
    await popover.setTitle("Team sync (remote)");
    await popover.clickOutside();
    await popover.expectAskedToDiscardChanges();

    // Click "Cancel" — the popover is still editing, with the new title
    await popover.keepEditing();
    await popover.expectNotAskedToDiscardChanges();
    await popover.expectTitle("Team sync (remote)");
    await popover.expectUpdateButton();

    // Click "Update" — the popover closes; Wednesday shows "Team sync (remote)"
    await popover.update();
    await popover.expectClosed();
    await app.expectEvent("Team sync (remote)", wednesday);
    await app.expectEventCount("Team sync", 4);

    await server.expectEvent("Team sync", {
      exceptions: [
        {
          occurrence: { date: wednesday, time: "14:00" },
          summary: "Team sync (remote)",
        },
      ],
    });
  });

  // Leaving the editor with Back does not save: the checklist's items that
  // expected it were dropped from the PR
  test("In the full editor, edit an occurrence, then press the browser's Back button — the editor closes and nothing is saved", async ({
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

    // Press the browser's Back button — the editor closes; Wednesday still
    // shows "Team sync"
    await app.back();
    await editor.expectClosed();
    await app.expectEvent("Team sync", wednesday);
    await app.expectNoEvent("Team sync (remote)");

    await server.expectNoEvent("Team sync (remote)");
    await server.expectEvent("Team sync", { exceptions: [] });
  });

  // https://github.com/nextcloud/calendar/issues/8667: after "Update this and
  // all future" in the popover, closing it asked "Discard changes?" although
  // everything was saved
  test('"This and future": change the title and click "Update" — the popover closes without asking "Discard changes?"', async ({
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
    await popover.edit("future");
    await popover.setTitle("Team sync (new format)");

    // Click "Update" — the popover closes without asking "Discard changes?";
    // Wednesday to Friday show "Team sync (new format)"
    await popover.update();
    await popover.expectClosed();
    await popover.expectNotAskedToDiscardChanges();
    await app.expectEventCount("Team sync (new format)", 3);
    await app.expectEventCount("Team sync", 2);

    // Split: the new series starts on Wednesday
    await server.expectEvent("Team sync (new format)", {
      date: wednesday,
      from: "14:00",
      timeZone: "Europe/Berlin",
    });
  });

  test('"This occurrence": change the title and click "Update" — the popover closes without asking "Discard changes?"', async ({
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
    await popover.setTitle("Team sync (Wednesday)");

    // Click "Update" — the popover closes without asking "Discard changes?";
    // Wednesday shows "Team sync (Wednesday)"
    await popover.update();
    await popover.expectClosed();
    await popover.expectNotAskedToDiscardChanges();
    await app.expectEvent("Team sync (Wednesday)", wednesday);

    await server.expectEvent("Team sync", {
      exceptions: [{ summary: "Team sync (Wednesday)" }],
    });
  });

  test('"Entire series": change the title and click "Update" — the popover closes without asking "Discard changes?"', async ({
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
    await popover.edit("series");
    await popover.setTitle("Daily sync");

    // Click "Update" — the popover closes without asking "Discard changes?";
    // every day is "Daily sync"
    await popover.update();
    await popover.expectClosed();
    await popover.expectNotAskedToDiscardChanges();
    await app.expectEventCount("Daily sync", 5);

    await server.expectEvent("Daily sync", { exceptions: [] });
  });
});
