import { thisWeek } from "../../support/dates.ts";
import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("08 Full editor", () => {
  test('08-01 With the simple editor turned off, open a recurring occurrence — the full editor opens read-only with an "Edit" menu in the header; choose a mode to start editing', async ({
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

    // Open Wednesday's "Team sync" — the full editor opens read-only, with
    // "Edit" in the header
    await app.openWeek(wednesday);
    const editor = await app.openEventInFullEditor("Team sync", wednesday);
    await editor.expectShows("Team sync");
    await editor.expectEditMenu();
    await editor.expectViewing();

    // Click "Edit" — it offers the three edit modes
    await editor.openEditMenu();
    await editor.expectEditModeChoices(["occurrence", "future", "series"]);

    // Click "Edit this occurrence" — the editor becomes editable and shows the
    // mode
    await editor.edit("occurrence");
    await editor.expectEditMode("occurrence");
    await editor.expectTitle("Team sync");
    await editor.expectNoEditMenu();

    // Change the title to "Team sync (remote)" and click "Update" — the editor
    // closes; Wednesday shows the new title, the other days "Team sync"
    await editor.setTitle("Team sync (remote)");
    await editor.update();
    await editor.expectClosed();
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

  test("08-02 With the simple editor turned off, open a non-recurring event — the full editor opens editable straight away", async ({
    server,
    app,
  }) => {
    const monday = thisWeek("monday");
    await server.addEvent({
      summary: "Lunch",
      date: monday,
      from: "12:00",
      to: "13:00",
    });
    // Calendar settings → "Simple event editor" off
    await app.turnOffSimpleEditor();

    // Open "Lunch" on Monday — the full editor opens editable, without "Edit"
    // or a mode hint
    await app.openWeek(monday);
    const editor = await app.openEventInFullEditor("Lunch");
    await editor.expectTitle("Lunch");
    await editor.expectEditing();
    await editor.expectNoEditMenu();
    await editor.expectNoEditModeHint();

    // Change the title to "Team lunch" and click "Update" — the editor closes,
    // the grid shows the new title
    await editor.setTitle("Team lunch");
    await editor.update();
    await editor.expectClosed();
    await app.expectEvent("Team lunch");

    await server.expectNoEvent("Lunch");
    await server.expectEvent("Team lunch", {});
  });

  test('08-03 In the popover, choose a mode, then click "More details" — the full editor opens already in that mode', async ({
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
    await popover.expectEditMode("series");

    // Click "More details" — the full editor opens editable, in "entire series"
    const editor = await popover.moreDetails();
    await editor.expectEditMode("series");
    await editor.expectTitle("Team sync");
    await editor.expectNoEditMenu();

    // Set the location "Room 2" and click "Update" — the editor closes
    await editor.setLocation("Room 2");
    await editor.update();
    await editor.expectClosed();

    // Open Thursday's "Team sync" — it is in "Room 2" too
    const thursday = await app.openEvent("Team sync", thisWeek("thursday"));
    await thursday.expectLocation("Room 2");

    await server.expectEvent("Team sync", {
      location: "Room 2",
      exceptions: [],
    });
  });

  test('08-04 In the popover\'s view mode, click "More details" on a recurring occurrence — the full editor opens read-only with the "Edit" menu', async ({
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
    await popover.expectEditMenu();

    // Click "More details" — the full editor opens read-only, with "Edit" in
    // the header
    const editor = await popover.moreDetails();
    await editor.expectShows("Team sync");
    await editor.expectEditMenu();
    await editor.expectViewing();
    await editor.expectNoEditModeHint();
  });

  test('08-05 Open a recurring event via a direct link to the full editor — it opens read-only with the "Edit" menu', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    const event = await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    // Open the link to Wednesday's "Team sync" in the full editor — it opens
    // read-only, with "Edit" in the header
    const editor = await app.openLinkToOccurrence(event, wednesday, "14:00");
    await editor.expectShows("Team sync");
    await editor.expectShowsStart(wednesday, "14:00");
    await editor.expectEditMenu();
    await editor.expectViewing();

    // Click "Edit" — it offers the three edit modes
    await editor.openEditMenu();
    await editor.expectEditModeChoices(["occurrence", "future", "series"]);
  });
});
