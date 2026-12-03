import { icalDate, thisWeek } from "../../support/dates.ts";
import { splitEvent, vevent } from "../../support/ical.ts";
import { expect, test } from "../fixtures.ts";
import { editModeHints } from "../pages/EventPopover.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("07 Auto-save and shortcuts", () => {
  test('07-01 Edit an occurrence in the popover (any mode), then click outside it — "Discard changes?" appears', async ({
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
      'Open Wednesday\'s "Team sync", choose "Edit this occurrence" and change the title to "Team sync (remote)"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("occurrence");
        await expect(popover.editModeHint).toHaveText(editModeHints.occurrence);
        await popover.title.fill("Team sync (remote)");
        return popover;
      },
    );

    await story.step(
      'Click outside the popover — "Discard changes?" appears',
      async () => {
        await popover.clickOutside();
        await expect(popover.discardChangesDialog).toBeVisible();
      },
    );

    await story.step(
      'Click "Discard" — the popover closes and every day still shows "Team sync"',
      async () => {
        await popover.discardChanges();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync")).toHaveCount(5);
        await expect(calendar.event("Team sync (remote)")).toHaveCount(0);
      },
    );

    expect(await caldav.findEvents("Team sync (remote)")).toHaveLength(0);
    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(splitEvent(stored[0]).exceptions).toHaveLength(0);
  });

  test("07-02 In a recurring event, Ctrl+Enter saves in the chosen mode", async ({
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
      'Open Wednesday\'s "Team sync", choose "Edit this occurrence" and change the title to "Team sync (remote)"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("occurrence");
        await expect(popover.editModeHint).toHaveText(editModeHints.occurrence);
        await popover.title.fill("Team sync (remote)");
        return popover;
      },
    );

    await story.step(
      'Press Ctrl+Enter — the popover closes; Wednesday shows "Team sync (remote)", the other days "Team sync"',
      async () => {
        await popover.saveWithShortcut();
        await expect(popover.root).toBeHidden();
        await expect(
          calendar.event("Team sync (remote)", wednesday),
        ).toBeVisible();
        await expect(calendar.event("Team sync")).toHaveCount(4);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toMatch(/^SUMMARY:Team sync\r?$/m);
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain(
      `RECURRENCE-ID;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
    expect(exceptions[0]).toContain("SUMMARY:Team sync (remote)");
  });
});
