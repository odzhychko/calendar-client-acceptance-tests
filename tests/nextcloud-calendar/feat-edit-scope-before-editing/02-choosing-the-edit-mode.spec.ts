import { test } from "../fixtures.ts";

test.describe("02 Choosing the edit mode", () => {
  test('02-01 Open a middle occurrence — "Edit" is a menu with "this occurrence", "this and future occurrences" and "entire series"', async ({
    server,
    user,
  }) => {
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Wednesday's "Team sync", a middle occurrence
    await user.openWeek("wednesday");
    const popover = await user.openEvent("Team sync", "wednesday");

    // Open the "Edit" menu — it offers all three edit modes
    await popover.openEditMenu();
    await popover.offersEditModes([
      "this occurrence",
      "this and future",
      "entire series",
    ]);
  });

  test('02-02 Open the first occurrence — the menu offers "this occurrence" and "entire series" only', async ({
    server,
    user,
  }) => {
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Monday's "Team sync", the first occurrence
    await user.openWeek("monday");
    const popover = await user.openEvent("Team sync", "monday");

    // Open the "Edit" menu — it offers "this occurrence" and "entire series"
    // only
    await popover.openEditMenu();
    await popover.offersEditModes(["this occurrence", "entire series"]);
  });

  test('02-03 Open an existing exception — the menu offers "this occurrence" and "entire series" only', async ({
    server,
    user,
  }) => {
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: { wednesday: { at: "16:00–17:00" } },
    });

    // Open Wednesday's "Team sync", moved to 4:00 PM
    await user.openWeek("wednesday");
    const popover = await user.openEvent("Team sync", "wednesday");

    // Open the "Edit" menu — it offers "this occurrence" and "entire series"
    // only
    await popover.openEditMenu();
    await popover.offersEditModes(["this occurrence", "entire series"]);
  });

  test("02-04 After choosing a mode, a hint above the title shows it; the mode can't be switched until saving or closing the editor", async ({
    server,
    user,
  }) => {
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });
    await user.openWeek("wednesday");

    // The hint says "this occurrence", and there is no "Edit" menu to switch
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this occurrence",
    );
    await popover.showsEditMode("this occurrence");
    await popover.hasNoEditButton();

    // Close the editor and edit the occurrence again in "this and future" —
    // the hint says so
    await popover.close();
    const reopened = await user.editEvent(
      "Team sync",
      "wednesday",
      "this and future",
    );
    await reopened.showsEditMode("this and future");
    await reopened.hasNoEditButton();

    // Close the editor and edit the occurrence again in "entire series" — the
    // hint says so
    await reopened.close();
    const again = await user.editEvent(
      "Team sync",
      "wednesday",
      "entire series",
    );
    await again.showsEditMode("entire series");
    await again.hasNoEditButton();
  });

  test('02-05 The save button is a single "Update" button; no scope menu appears when saving', async ({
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
    await popover.setTitle("Team sync with Anna");

    await popover.hasSingleUpdateButton();

    // Click "Update" — it saves right away and the popover closes, no scope
    // menu appears
    await popover.update();
    await popover.hasNoMenuOpen();

    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      wednesday: "Team sync with Anna 14:00–15:00",
    });

    await server.hasAsAdded(teamSync, {
      changed: { wednesday: { title: "Team sync with Anna" } },
    });
  });
});
