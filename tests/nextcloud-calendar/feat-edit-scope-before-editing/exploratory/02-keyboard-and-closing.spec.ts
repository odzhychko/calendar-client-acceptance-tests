import { thisWeek } from "../../../support/dates.ts";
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

    // Open Wednesday's "Team sync" and click "Edit" — the mode menu opens
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.openEditMenu();
    await popover.expectEditModeChoices(["occurrence", "future", "series"]);

    // Press Escape — the menu and the whole popover close
    await app.pressEscape();
    await popover.expectClosed();

    // Open it again and choose "Edit this occurrence" — the cursor is in the
    // title; press Escape — nothing happens
    await app.openEvent("Team sync", wednesday);
    await popover.edit("occurrence");
    await popover.expectTitleFocused();
    await app.pressEscape();
    await popover.expectEditMode("occurrence");

    // Click the mode hint, so the cursor leaves the title, and press Escape —
    // without changes, the popover closes
    await popover.clickEditModeHint();
    await app.pressEscape();
    await popover.expectClosed();

    // Open it again, choose "Edit entire series", change the title to "Weekly
    // sync", click the mode hint and press Escape — "Discard changes?" appears
    await app.openEvent("Team sync", wednesday);
    await popover.edit("series");
    await popover.setTitle("Weekly sync");
    await popover.clickEditModeHint();
    await app.pressEscape();
    await popover.expectAskedToDiscardChanges();

    // Click "Discard" — the popover closes, every day still shows "Team sync"
    await popover.discardChanges();
    await popover.expectClosed();
    await app.expectEventCount("Team sync", 5);

    await server.expectNoEvent("Weekly sync");
    await server.expectEvent("Team sync", { exceptions: [] });
  });
});
