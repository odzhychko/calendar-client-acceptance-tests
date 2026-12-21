import { test } from "../../fixtures.ts";

// Exploratory session. Charter: close the popover with Escape in each of its
// new states: the "Edit" menu open, editing without changes, editing with
// changes.
//
// Found:
// - Escape with the "Edit" menu open closes the whole popover, not just the
//   menu. The "Actions" menu does the same, so this is not new.
// - Escape while the cursor is in a text field does nothing. Choosing a mode
//   puts the cursor in the title, so right after that Escape does nothing.
//   With the focus elsewhere, Escape closes, or asks "Discard changes?".

test.describe("02 Keyboard and closing", () => {
  test("Close the popover with Escape while choosing a mode and while editing", async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Wednesday's "Team sync" and click "Edit" — the mode menu opens
    await user.openWeek("wednesday");
    const popover = await user.openEvent("Team sync", "wednesday");
    await popover.openEditMenu();
    await popover.offersEditModes([
      "this occurrence",
      "this and future",
      "entire series",
    ]);

    // Press Escape — the menu and the whole popover close
    await user.pressEscape();
    await popover.isClosed();

    // Open it again and choose "Edit this occurrence" — the cursor is in the
    // title; press Escape — nothing happens
    const occurrence = await user.editEvent(
      "Team sync",
      "wednesday",
      "this occurrence",
    );
    await occurrence.hasTitleFocused();
    await user.pressEscape();
    await occurrence.showsEditMode("this occurrence");

    // Click the mode hint, so the cursor leaves the title, and press Escape —
    // without changes, the popover closes
    await occurrence.clickEditModeHint();
    await user.pressEscape();
    await occurrence.isClosed();

    // Open it again, choose "Edit entire series", change the title to "Weekly
    // sync", click the mode hint and press Escape — "Discard changes?" appears
    const series = await user.editEvent(
      "Team sync",
      "wednesday",
      "entire series",
    );
    await series.setTitle("Weekly sync");
    await series.clickEditModeHint();
    await user.pressEscape();
    await series.asksToDiscardChanges();

    // Click "Discard" — the popover closes, every day still shows "Team sync"
    await series.discardChanges();
    await series.isClosed();
    await user.seesWeek({ "monday–friday": "Team sync 14:00–15:00" });

    await server.hasNo("Weekly sync");
    await server.hasAsAdded(teamSync);
  });
});
