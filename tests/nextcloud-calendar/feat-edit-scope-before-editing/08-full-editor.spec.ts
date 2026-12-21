import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("08 Full editor", () => {
  test('08-01 With the simple editor turned off, open a recurring occurrence — the full editor opens read-only with an "Edit" menu in the header; choose a mode to start editing', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });
    // Calendar settings → "Simple event editor" off
    await user.turnOffSimpleEditor();

    // Open Wednesday's "Team sync" — the full editor opens read-only, with
    // "Edit" in the header
    await user.openWeek("wednesday");
    const editor = await user.openEventInFullEditor("Team sync", "wednesday");
    await editor.shows("Team sync");
    await editor.hasEditMenu();
    await editor.isViewing();

    // Click "Edit" — it offers the three edit modes
    await editor.openEditMenu();
    await editor.offersEditModes([
      "this occurrence",
      "this and future",
      "entire series",
    ]);

    // Click "Edit this occurrence" — the editor becomes editable and shows the
    // mode
    await editor.edit("this occurrence");
    await editor.showsEditMode("this occurrence");
    await editor.showsTitle("Team sync");
    await editor.hasNoEditMenu();

    // Change the title to "Team sync (remote)" and click "Update" — the editor
    // closes; Wednesday shows the new title, the other days "Team sync"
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

  test("08-02 With the simple editor turned off, open a non-recurring event — the full editor opens editable straight away", async ({
    server,
    user,
  }) => {
    const lunch = await server.addEvent("Lunch", {
      on: "monday",
      at: "12:00–13:00",
    });
    // Calendar settings → "Simple event editor" off
    await user.turnOffSimpleEditor();

    // Open "Lunch" on Monday — the full editor opens editable, without "Edit"
    // or a mode hint
    await user.openWeek("monday");
    const editor = await user.openEventInFullEditor("Lunch");
    await editor.showsTitle("Lunch");
    await editor.isEditing();
    await editor.hasNoEditMenu();
    await editor.showsNoEditModeHint();

    // Change the title to "Team lunch" and click "Update" — the editor closes,
    // the grid shows the new title
    await editor.setTitle("Team lunch");
    await editor.update();
    await user.seesWeek({ monday: "Team lunch 12:00–13:00" });

    await server.hasNo("Lunch");
    await server.hasAsAdded(lunch, { title: "Team lunch" });
  });

  test('08-03 In the popover, choose a mode, then click "More details" — the full editor opens already in that mode', async ({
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
    await popover.showsEditMode("entire series");

    // Click "More details" — the full editor opens editable, in "entire series"
    const editor = await popover.moreDetails();
    await editor.showsEditMode("entire series");
    await editor.showsTitle("Team sync");
    await editor.hasNoEditMenu();

    // Set the location "Room 2" and click "Update" — the editor closes
    await editor.setLocation("Room 2");
    await editor.update();

    // Open Thursday's "Team sync" — it is in "Room 2" too
    const thursday = await user.openEvent("Team sync", "thursday");
    await thursday.showsLocation("Room 2");

    await server.hasAsAdded(teamSync, { location: "Room 2" });
  });

  test('08-04 In the popover\'s view mode, click "More details" on a recurring occurrence — the full editor opens read-only with the "Edit" menu', async ({
    server,
    user,
  }) => {
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    await user.openWeek("wednesday");
    const popover = await user.openEvent("Team sync", "wednesday");
    await popover.hasEditMenu();

    // Click "More details" — the full editor opens read-only, with "Edit" in
    // the header
    const editor = await popover.moreDetails();
    await editor.shows("Team sync");
    await editor.hasEditMenu();
    await editor.isViewing();
    await editor.showsNoEditModeHint();
  });

  test('08-05 Open a recurring event via a direct link to the full editor — it opens read-only with the "Edit" menu', async ({
    server,
    user,
  }) => {
    const event = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open the link to Wednesday's "Team sync" in the full editor — it opens
    // read-only, with "Edit" in the header
    const editor = await user.openLinkToOccurrence(event, "wednesday", "14:00");
    await editor.shows("Team sync");
    await editor.showsStart("wednesday", "14:00");
    await editor.hasEditMenu();
    await editor.isViewing();

    // Click "Edit" — it offers the three edit modes
    await editor.openEditMenu();
    await editor.offersEditModes([
      "this occurrence",
      "this and future",
      "entire series",
    ]);
  });
});
