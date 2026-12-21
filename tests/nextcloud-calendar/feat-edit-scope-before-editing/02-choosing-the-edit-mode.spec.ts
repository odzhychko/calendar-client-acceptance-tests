import { thisWeek } from "../../support/dates.ts";
import { test } from "../fixtures.ts";

test.describe("02 Choosing the edit mode", () => {
  test('02-01 Open a middle occurrence — "Edit" is a menu with "this occurrence", "this and future occurrences" and "entire series"', async ({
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

    // Open Wednesday's "Team sync", a middle occurrence
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);

    // Open the "Edit" menu — it offers all three edit modes
    await popover.openEditMenu();
    await popover.expectEditModeChoices(["occurrence", "future", "series"]);
  });

  test('02-02 Open the first occurrence — the menu offers "this occurrence" and "entire series" only', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const monday = thisWeek("monday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    // Open Monday's "Team sync", the first occurrence
    await app.openWeek(monday);
    const popover = await app.openEvent("Team sync", monday);

    // Open the "Edit" menu — it offers "this occurrence" and "entire series"
    // only
    await popover.openEditMenu();
    await popover.expectEditModeChoices(["occurrence", "series"]);
  });

  test('02-03 Open an existing exception — the menu offers "this occurrence" and "entire series" only', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week at 14:00; Wednesday's
    // occurrence was moved to 16:00
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [{ occurrence: wednesday, from: "16:00", to: "17:00" }],
    });

    // Open Wednesday's "Team sync", moved to 4:00 PM
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);

    // Open the "Edit" menu — it offers "this occurrence" and "entire series"
    // only
    await popover.openEditMenu();
    await popover.expectEditModeChoices(["occurrence", "series"]);
  });

  test("02-04 After choosing a mode, a hint above the title shows it; the mode can't be switched until saving or closing the editor", async ({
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

    // Open Wednesday's "Team sync" and choose "Edit this occurrence" — the hint
    // says so, and there is no "Edit" menu to switch
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("occurrence");
    await popover.expectEditMode("occurrence");
    await popover.expectNoEditButton();

    // Close the editor, open the occurrence again and choose "Edit this and
    // future occurrences" — the hint says so
    await popover.close();
    const reopened = await app.openEvent("Team sync", wednesday);
    await reopened.edit("future");
    await reopened.expectEditMode("future");
    await reopened.expectNoEditButton();

    // Close the editor, open the occurrence again and choose "Edit entire
    // series" — the hint says so
    await reopened.close();
    const again = await app.openEvent("Team sync", wednesday);
    await again.edit("series");
    await again.expectEditMode("series");
    await again.expectNoEditButton();
  });

  test('02-05 The save button is a single "Update" button; no scope menu appears when saving', async ({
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
    await popover.setTitle("Team sync with Anna");

    await popover.expectUpdateIsSingleButton();

    // Click "Update" — it saves right away and the popover closes, no scope
    // menu appears
    await popover.update();
    await popover.expectClosed();
    await popover.expectNoMenuOpen();

    // Wednesday shows "Team sync with Anna", the other days "Team sync"
    await app.expectEvent("Team sync with Anna", wednesday);
    await app.expectEventCount("Team sync", 4);

    await server.expectEvent("Team sync", {
      exceptions: [{ summary: "Team sync with Anna" }],
    });
  });
});
