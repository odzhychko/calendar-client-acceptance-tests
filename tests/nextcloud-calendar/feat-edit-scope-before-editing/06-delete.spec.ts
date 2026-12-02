import { addDays, icalDate, thisWeek } from "../../support/dates.ts";
import { splitEvent, vevent } from "../../support/ical.ts";
import { expect, test } from "../fixtures.ts";
import { deleteLabels, editModeHints } from "../pages/EventPopover.ts";

// All events are around the current week; times are in the browser's time zone.

test.describe("06 Delete", () => {
  test('06-01 Delete the first occurrence with "Delete this occurrence" — only that date disappears; the rest of the series remains', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Five Wednesdays, from two weeks ago to in two weeks
    const wednesday = thisWeek("wednesday");
    const firstWednesday = addDays(wednesday, -14);
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: firstWednesday,
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
      }),
    );

    const popover = await story.step(
      'Open "Team sync" on its first Wednesday, two weeks ago',
      async () => {
        await calendar.goto("timeGridWeek", firstWednesday);
        return calendar.openEvent("Team sync");
      },
    );

    await story.step(
      'Click "Actions" → "Delete this occurrence" — it disappears from the grid',
      async () => {
        await popover.delete("occurrence");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync")).toHaveCount(0);
      },
    );

    await story.step(
      'Go to the following week — "Team sync" is still there',
      async () => {
        await calendar.goto("timeGridWeek", addDays(firstWednesday, 7));
        await expect(calendar.event("Team sync")).toBeVisible();
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(firstWednesday)}T140000`,
    );
    expect(stored[0]).toContain("RRULE:FREQ=WEEKLY;COUNT=5");
    expect(stored[0]).toContain(
      `EXDATE;TZID=Europe/Berlin:${icalDate(firstWednesday)}T140000`,
    );
  });

  test('06-02 Delete an existing exception with "Delete entire series" — the whole series is deleted', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Five Wednesdays, from two weeks ago to in two weeks; this Wednesday's
    // occurrence is moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: addDays(wednesday, -14),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
        exceptions: [
          {
            occurrence: wednesday,
            from: "16:00",
            to: "17:00",
            summary: "Team sync (moved)",
          },
        ],
      }),
    );
    // An unrelated event next week, which must stay
    await caldav.putEvent(
      vevent({
        summary: "Lunch",
        date: addDays(wednesday, 8),
        from: "12:00",
        to: "13:00",
      }),
    );

    const popover = await story.step(
      'Open "Team sync (moved)" this Wednesday and click "Actions" — it offers "Delete this occurrence" and "Delete entire series"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync (moved)");
        await popover.actionsButton.click();
        await expect(
          popover.actionsMenuItems.filter({ hasText: "Delete" }),
        ).toHaveText([deleteLabels.occurrence, deleteLabels.series]);
        return popover;
      },
    );

    await story.step(
      'Click "Delete entire series" — the exception disappears from the grid',
      async () => {
        await popover.chooseDelete("series");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync (moved)")).toHaveCount(0);
      },
    );

    await story.step(
      'Go to next week — "Team sync" is gone, "Lunch" is still there',
      async () => {
        await calendar.goto("timeGridWeek", addDays(wednesday, 7));
        // Shown with the same request as the series: the grid has loaded
        await expect(calendar.event("Lunch")).toBeVisible();
        await expect(calendar.event("Team sync")).toHaveCount(0);
      },
    );

    expect(await caldav.findEvents("Team sync")).toHaveLength(0);
    expect(await caldav.findEvents("Lunch")).toHaveLength(1);
  });

  test('06-03 Delete an existing exception with "Delete this occurrence" — only that occurrence is removed', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Five Wednesdays, from two weeks ago to in two weeks; this Wednesday's
    // occurrence is moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: addDays(wednesday, -14),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
        exceptions: [
          {
            occurrence: wednesday,
            from: "16:00",
            to: "17:00",
            summary: "Team sync (moved)",
          },
        ],
      }),
    );
    // An unrelated event this week, to tell when the grid has loaded
    await caldav.putEvent(
      vevent({
        summary: "Lunch",
        date: addDays(wednesday, 1),
        from: "12:00",
        to: "13:00",
      }),
    );

    const popover = await story.step(
      'Open "Team sync (moved)" this Wednesday',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        return calendar.openEvent("Team sync (moved)");
      },
    );

    await story.step(
      'Click "Actions" → "Delete this occurrence" — the exception disappears from the grid',
      async () => {
        await popover.delete("occurrence");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync (moved)")).toHaveCount(0);
      },
    );

    await story.step(
      'Reload the week — "Team sync" does not come back at its original time',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        // Shown with the same request as the series: the grid has loaded
        await expect(calendar.event("Lunch")).toBeVisible();
        await expect(calendar.event("Team sync")).toHaveCount(0);
        await expect(calendar.event("Team sync (moved)")).toHaveCount(0);
      },
    );

    await story.step(
      'Go to next week — "Team sync" is still there',
      async () => {
        await calendar.goto("timeGridWeek", addDays(wednesday, 7));
        await expect(calendar.event("Team sync")).toBeVisible();
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(exceptions).toHaveLength(0);
    expect(series).toContain("RRULE:FREQ=WEEKLY;COUNT=5");
    expect(series).toContain(
      `EXDATE;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
  });

  test('06-04 Delete a middle occurrence with "this occurrence", "this and future" and "entire series" — each removes exactly that scope', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Three series of five weekly occurrences, from two weeks ago to in two
    // weeks: one per scope, each on its own weekday
    const monday = thisWeek("monday");
    const tuesday = thisWeek("tuesday");
    const thursday = thisWeek("thursday");
    for (const [summary, day] of [
      ["Review", monday],
      ["Planning", tuesday],
      ["Retro", thursday],
    ] as const) {
      await caldav.putEvent(
        vevent({
          summary,
          date: addDays(day, -14),
          from: "14:00",
          to: "15:00",
          rrule: "FREQ=WEEKLY;COUNT=5",
        }),
      );
    }

    await story.step(
      'Open "Review" this Monday, click "Actions" → "Delete this occurrence" — it disappears',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        const popover = await calendar.openEvent("Review");
        await popover.delete("occurrence");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Review")).toHaveCount(0);
      },
    );

    await story.step(
      'Open "Planning" this Tuesday, click "Actions" → "Delete this and future occurrences" — it disappears',
      async () => {
        const popover = await calendar.openEvent("Planning");
        await popover.delete("future");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Planning")).toHaveCount(0);
      },
    );

    await story.step(
      'Open "Retro" this Thursday, click "Actions" → "Delete entire series" — it disappears',
      async () => {
        const popover = await calendar.openEvent("Retro");
        await popover.delete("series");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Retro")).toHaveCount(0);
      },
    );

    await story.step(
      'Go to last week — "Review" and "Planning" are there, "Retro" is gone',
      async () => {
        await calendar.goto("timeGridWeek", addDays(monday, -7));
        await expect(calendar.event("Review")).toBeVisible();
        await expect(calendar.event("Planning")).toBeVisible();
        await expect(calendar.event("Retro")).toHaveCount(0);
      },
    );

    await story.step(
      'Go to next week — "Review" is there, "Planning" and "Retro" are gone',
      async () => {
        await calendar.goto("timeGridWeek", addDays(monday, 7));
        await expect(calendar.event("Review")).toBeVisible();
        await expect(calendar.event("Planning")).toHaveCount(0);
        await expect(calendar.event("Retro")).toHaveCount(0);
      },
    );

    const review = await caldav.findEvents("Review");
    expect(review).toHaveLength(1);
    expect(review[0]).toContain("RRULE:FREQ=WEEKLY;COUNT=5");
    expect(review[0]).toContain(
      `EXDATE;TZID=Europe/Berlin:${icalDate(monday)}T140000`,
    );

    // Ends before this Tuesday, as the grid shows
    const planning = await caldav.findEvents("Planning");
    expect(planning).toHaveLength(1);
    expect(planning[0]).toMatch(/^RRULE:FREQ=WEEKLY;UNTIL=\d{8}T\d{6}Z\r?$/m);

    expect(await caldav.findEvents("Retro")).toHaveLength(0);
  });

  test('06-05 Choose "entire series", change the title without saving, then delete "this occurrence" — the occurrence is removed and the title change is not saved', async ({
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
      'Open "Team sync" this Wednesday, choose "Edit entire series" and change the title to "Weekly sync" without saving',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync");
        await popover.startEditing("series");
        await expect(popover.editModeHint).toHaveText(editModeHints.series);
        await popover.title.fill("Weekly sync");
        return popover;
      },
    );

    await story.step(
      'Click "Actions" → "Delete this occurrence" — it disappears from the grid, without asking to discard changes',
      async () => {
        await popover.delete("occurrence");
        await expect(popover.root).toBeHidden();
        await expect(popover.discardChangesDialog).toBeHidden();
        await expect(calendar.event("Team sync")).toHaveCount(0);
      },
    );

    await story.step(
      'Go to next week — the occurrence is still called "Team sync"',
      async () => {
        await calendar.goto("timeGridWeek", addDays(wednesday, 7));
        await expect(calendar.event("Team sync")).toBeVisible();
        await expect(calendar.event("Weekly sync")).toHaveCount(0);
      },
    );

    expect(await caldav.findEvents("Weekly sync")).toHaveLength(0);
    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain("RRULE:FREQ=WEEKLY;COUNT=5");
    expect(stored[0]).toContain(
      `EXDATE;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
  });
});
