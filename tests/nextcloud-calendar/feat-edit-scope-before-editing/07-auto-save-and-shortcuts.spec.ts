import { addDays, icalDate, thisWeek } from "../../support/dates.ts";
import { splitEvent, vevent } from "../../support/ical.ts";
import { expect, test } from "../fixtures.ts";
import { editModeHints } from "../pages/EventPopover.ts";

// All events are around the current week; times are in the browser's time zone.

test.describe("07 Auto-save and shortcuts", () => {
  test('07-01 Edit an occurrence in the popover (any mode), then click outside it — "Discard changes?" appears', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Five Wednesdays, from two weeks ago to in two weeks
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: addDays(wednesday, -14),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
      }),
    );

    const popover = await story.step(
      'Open "Team sync" this Wednesday, choose "Edit this occurrence" and change the title to "Team sync (remote)"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync");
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
      'Click "Discard" — the popover closes and the grid still shows "Team sync"',
      async () => {
        await popover.discardChanges();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync")).toBeVisible();
        await expect(calendar.event("Team sync (remote)")).toHaveCount(0);
      },
    );

    expect(await caldav.findEvents("Team sync (remote)")).toHaveLength(0);
    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(splitEvent(stored[0]).exceptions).toHaveLength(0);
  });

  test("07-02 Edit an occurrence in the popover (any mode), then press the browser's Back button — the changes are saved in the chosen mode, without asking again", async ({
    caldav,
    calendar,
    story,
  }) => {
    // Five Wednesdays, from two weeks ago to in two weeks
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: addDays(wednesday, -14),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
      }),
    );

    const popover = await story.step(
      'Open "Team sync" this Wednesday, choose "Edit this and future occurrences" and change the title to "Team sync (new format)"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync");
        await popover.startEditing("future");
        await expect(popover.editModeHint).toHaveText(editModeHints.future);
        await popover.title.fill("Team sync (new format)");
        return popover;
      },
    );

    await story.step(
      'Press the browser\'s Back button — the popover closes without asking, and the grid shows "Team sync (new format)"',
      async () => {
        await calendar.back();
        await expect(popover.root).toBeHidden();
        await expect(popover.discardChangesDialog).toBeHidden();
        await expect(calendar.event("Team sync (new format)")).toBeVisible();
        await expect(calendar.event("Team sync")).toHaveCount(0);
      },
    );

    await story.step('Last Wednesday still shows "Team sync"', async () => {
      await calendar.goto("timeGridWeek", addDays(wednesday, -7));
      await expect(calendar.event("Team sync")).toBeVisible();
    });

    // Split as "this and future" saves: the original series ends before this
    // Wednesday, a new one starts this Wednesday
    const original = await caldav.findEvents("Team sync");
    expect(original).toHaveLength(1);
    expect(original[0]).toMatch(/^RRULE:FREQ=WEEKLY;UNTIL=\d{8}T\d{6}Z\r?$/m);
    const split = await caldav.findEvents("Team sync (new format)");
    expect(split).toHaveLength(1);
    expect(split[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
  });

  test("07-03 Open event A, then event B; edit B, then press Back to return to A — B's changes are saved before A opens", async ({
    caldav,
    calendar,
    story,
  }) => {
    // Event A: a single event on Monday
    const monday = thisWeek("monday");
    await caldav.putEvent(
      vevent({ summary: "Lunch", date: monday, from: "12:00", to: "13:00" }),
    );
    // Event B: five Fridays, from two weeks ago to in two weeks
    const friday = thisWeek("friday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: addDays(friday, -14),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
      }),
    );

    const popover = await story.step('Open "Lunch" on Monday', async () => {
      await calendar.goto("timeGridWeek", monday);
      const popover = await calendar.openEvent("Lunch");
      await expect(popover.root).toContainText("Lunch");
      return popover;
    });

    await story.step(
      'Open "Team sync" on Friday, choose "Edit entire series" and change the title to "Weekly sync"',
      async () => {
        await calendar.openEvent("Team sync");
        await popover.startEditing("series");
        await expect(popover.editModeHint).toHaveText(editModeHints.series);
        await popover.title.fill("Weekly sync");
      },
    );

    await story.step(
      'Press the browser\'s Back button — "Lunch" opens again, and the grid shows "Weekly sync"',
      async () => {
        await calendar.back();
        await expect(popover.root).toContainText("Lunch");
        await expect(popover.editButton).toBeVisible();
        await expect(calendar.event("Weekly sync")).toBeVisible();
        await expect(calendar.event("Team sync")).toHaveCount(0);
      },
    );

    expect(await caldav.findEvents("Team sync")).toHaveLength(0);
    const stored = await caldav.findEvents("Weekly sync");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain("RRULE:FREQ=WEEKLY;COUNT=5");
    expect(splitEvent(stored[0]).exceptions).toHaveLength(0);
  });

  test("07-04 In a recurring event, Ctrl+Enter saves in the chosen mode", async ({
    caldav,
    calendar,
    story,
  }) => {
    // Five Wednesdays, from two weeks ago to in two weeks
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: addDays(wednesday, -14),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
      }),
    );

    const popover = await story.step(
      'Open "Team sync" this Wednesday, choose "Edit this occurrence" and change the title to "Team sync (remote)"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync");
        await popover.startEditing("occurrence");
        await expect(popover.editModeHint).toHaveText(editModeHints.occurrence);
        await popover.title.fill("Team sync (remote)");
        return popover;
      },
    );

    await story.step(
      'Press Ctrl+Enter — the popover closes, and this Wednesday shows "Team sync (remote)"',
      async () => {
        await popover.saveWithShortcut();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync (remote)")).toBeVisible();
        await expect(calendar.event("Team sync")).toHaveCount(0);
      },
    );

    await story.step('Next Wednesday still shows "Team sync"', async () => {
      await calendar.goto("timeGridWeek", addDays(wednesday, 7));
      await expect(calendar.event("Team sync")).toBeVisible();
    });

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

  test("07-05 After saving in the popover, it returns to view mode; choose a mode again (it can differ), edit, press Back — the changes are saved in the new mode", async ({
    caldav,
    calendar,
    story,
  }) => {
    // Five Wednesdays, from two weeks ago to in two weeks
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: addDays(wednesday, -14),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
      }),
    );

    const popover = await story.step(
      'Open "Team sync" this Wednesday, choose "Edit entire series", set the location "Room 2" and click "Update" — the popover returns to view mode',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync");
        await popover.startEditing("series");
        await popover.locationInput.fill("Room 2");
        await popover.updateButton.click();
        await expect(popover.editMenuButton).toBeVisible();
        await expect(popover.location).toContainText("Room 2");
        return popover;
      },
    );

    await story.step(
      'Click "Edit" → "Edit this occurrence" and change the title to "Team sync (remote)"',
      async () => {
        await popover.startEditing("occurrence");
        await expect(popover.editModeHint).toHaveText(editModeHints.occurrence);
        await popover.title.fill("Team sync (remote)");
      },
    );

    await story.step(
      'Press the browser\'s Back button — the popover closes, and this Wednesday shows "Team sync (remote)"',
      async () => {
        await calendar.back();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync (remote)")).toBeVisible();
        await expect(calendar.event("Team sync")).toHaveCount(0);
      },
    );

    await story.step(
      'Open "Team sync" next Wednesday — it is in "Room 2"',
      async () => {
        await calendar.goto("timeGridWeek", addDays(wednesday, 7));
        const next = await calendar.openEvent("Team sync");
        await expect(next.location).toContainText("Room 2");
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toMatch(/^SUMMARY:Team sync\r?$/m);
    expect(series).toContain("LOCATION:Room 2");
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain(
      `RECURRENCE-ID;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
    expect(exceptions[0]).toContain("SUMMARY:Team sync (remote)");
  });
});
