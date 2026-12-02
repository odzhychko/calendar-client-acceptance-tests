import { thisWeek } from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { expect, test } from "../../fixtures.ts";
import { editModeHints } from "../../pages/EventPopover.ts";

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
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
      }),
    );

    const popover = await story.step(
      'Open Wednesday\'s "Team sync" and click "Edit" — the mode menu opens',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.editMenuButton.click();
        await expect(popover.editModeOptions).toHaveCount(3);
        return popover;
      },
    );

    await story.step(
      "Press Escape — the menu and the whole popover close",
      async () => {
        await calendar.page.keyboard.press("Escape");
        await expect(popover.root).toBeHidden();
      },
    );

    await story.step(
      'Open it again and choose "Edit this occurrence" — the cursor is in the title; press Escape — nothing happens',
      async () => {
        await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("occurrence");
        await expect(popover.title).toBeFocused();
        await calendar.page.keyboard.press("Escape");
        await expect(popover.editModeHint).toHaveText(editModeHints.occurrence);
      },
    );

    await story.step(
      "Click the mode hint, so the cursor leaves the title, and press Escape — without changes, the popover closes",
      async () => {
        await popover.editModeHint.click();
        await calendar.page.keyboard.press("Escape");
        await expect(popover.root).toBeHidden();
      },
    );

    await story.step(
      'Open it again, choose "Edit entire series", change the title to "Weekly sync", click the mode hint and press Escape — "Discard changes?" appears',
      async () => {
        await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("series");
        await popover.title.fill("Weekly sync");
        await popover.editModeHint.click();
        await calendar.page.keyboard.press("Escape");
        await expect(popover.discardChangesDialog).toBeVisible();
      },
    );

    await story.step(
      'Click "Discard" — the popover closes, every day still shows "Team sync"',
      async () => {
        await popover.discardChanges();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync")).toHaveCount(5);
      },
    );

    expect(await caldav.findEvents("Weekly sync")).toHaveLength(0);
    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(splitEvent(stored[0]).exceptions).toHaveLength(0);
  });
});
