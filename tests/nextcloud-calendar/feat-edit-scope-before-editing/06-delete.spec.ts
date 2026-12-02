import { icalDate, thisWeek } from "../../support/dates.ts";
import { splitEvent, vevent } from "../../support/ical.ts";
import { expect, test } from "../fixtures.ts";
import { deleteLabels, editModeHints } from "../pages/EventPopover.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("06 Delete", () => {
  test('06-01 Delete the first occurrence with "Delete this occurrence" — only that date disappears; the rest of the series remains', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week
    const monday = thisWeek("monday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: monday,
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
      }),
    );

    const popover = await story.step(
      'Open Monday\'s "Team sync", the first occurrence',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        return calendar.openEvent("Team sync", monday);
      },
    );

    await story.step(
      'Click "Actions" → "Delete this occurrence" — Monday\'s disappears, Tuesday to Friday remain',
      async () => {
        await popover.delete("occurrence");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync", monday)).toHaveCount(0);
        await expect(calendar.event("Team sync")).toHaveCount(4);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(monday)}T140000`,
    );
    expect(stored[0]).toContain("RRULE:FREQ=DAILY;COUNT=5");
    expect(stored[0]).toContain(
      `EXDATE;TZID=Europe/Berlin:${icalDate(monday)}T140000`,
    );
  });

  test('06-02 Delete an existing exception with "Delete entire series" — the whole series is deleted', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week; Wednesday's occurrence is
    // moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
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
    // An unrelated event, which must stay
    await caldav.putEvent(
      vevent({
        summary: "Lunch",
        date: thisWeek("tuesday"),
        from: "12:00",
        to: "13:00",
      }),
    );

    const popover = await story.step(
      'Open Wednesday\'s "Team sync (moved)" and click "Actions" — it offers "Delete this occurrence" and "Delete entire series"',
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
      'Click "Delete entire series" — every "Team sync" disappears, "Lunch" stays',
      async () => {
        await popover.chooseDelete("series");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync (moved)")).toHaveCount(0);
        await expect(calendar.event("Team sync")).toHaveCount(0);
        await expect(calendar.event("Lunch")).toBeVisible();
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
    // Every day from Monday to Friday this week; Wednesday's occurrence is
    // moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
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

    const popover = await story.step(
      'Open Wednesday\'s "Team sync (moved)"',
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
      'Reload the week — Wednesday has no "Team sync" at its original time either; the other days still do',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        await expect(calendar.event("Team sync")).toHaveCount(4);
        await expect(calendar.event("Team sync", wednesday)).toHaveCount(0);
        await expect(calendar.event("Team sync (moved)")).toHaveCount(0);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(exceptions).toHaveLength(0);
    expect(series).toContain("RRULE:FREQ=DAILY;COUNT=5");
    expect(series).toContain(
      `EXDATE;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
  });

  test('06-04 Delete a middle occurrence with "this occurrence", "this and future" and "entire series" — each removes exactly that scope', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Three series, every day from Monday to Friday this week: one per scope,
    // each at its own time
    const wednesday = thisWeek("wednesday");
    for (const [summary, from, to] of [
      ["Review", "09:00", "10:00"],
      ["Planning", "12:00", "13:00"],
      ["Retro", "16:00", "17:00"],
    ] as const) {
      await caldav.putEvent(
        vevent({
          summary,
          date: thisWeek("monday"),
          from,
          to,
          rrule: "FREQ=DAILY;COUNT=5",
        }),
      );
    }

    await story.step(
      'Open Wednesday\'s "Review", click "Actions" → "Delete this occurrence" — only Wednesday\'s disappears',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Review", wednesday);
        await popover.delete("occurrence");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Review", wednesday)).toHaveCount(0);
        await expect(calendar.event("Review")).toHaveCount(4);
      },
    );

    await story.step(
      'Open Wednesday\'s "Planning", click "Actions" → "Delete this and future occurrences" — Wednesday to Friday disappear',
      async () => {
        const popover = await calendar.openEvent("Planning", wednesday);
        await popover.delete("future");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Planning")).toHaveCount(2);
      },
    );

    await story.step(
      'Open Wednesday\'s "Retro", click "Actions" → "Delete entire series" — every "Retro" disappears',
      async () => {
        const popover = await calendar.openEvent("Retro", wednesday);
        await popover.delete("series");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Retro")).toHaveCount(0);
      },
    );

    const review = await caldav.findEvents("Review");
    expect(review).toHaveLength(1);
    expect(review[0]).toContain("RRULE:FREQ=DAILY;COUNT=5");
    expect(review[0]).toContain(
      `EXDATE;TZID=Europe/Berlin:${icalDate(wednesday)}T090000`,
    );

    // Ends before Wednesday, as the grid shows
    const planning = await caldav.findEvents("Planning");
    expect(planning).toHaveLength(1);
    expect(planning[0]).toMatch(/^RRULE:FREQ=DAILY;UNTIL=\d{8}T\d{6}Z\r?$/m);

    expect(await caldav.findEvents("Retro")).toHaveLength(0);
  });

  test('06-05 Choose "entire series", change the title without saving, then delete "this occurrence" — the occurrence is removed and the title change is not saved', async ({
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
      'Open Wednesday\'s "Team sync", choose "Edit entire series" and change the title to "Daily sync" without saving',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("series");
        await expect(popover.editModeHint).toHaveText(editModeHints.series);
        await popover.title.fill("Daily sync");
        return popover;
      },
    );

    await story.step(
      'Click "Actions" → "Delete this occurrence" — Wednesday\'s disappears without asking to discard changes; the other days are still "Team sync"',
      async () => {
        await popover.delete("occurrence");
        await expect(popover.root).toBeHidden();
        await expect(popover.discardChangesDialog).toBeHidden();
        await expect(calendar.event("Team sync", wednesday)).toHaveCount(0);
        await expect(calendar.event("Team sync")).toHaveCount(4);
        await expect(calendar.event("Daily sync")).toHaveCount(0);
      },
    );

    expect(await caldav.findEvents("Daily sync")).toHaveLength(0);
    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain("RRULE:FREQ=DAILY;COUNT=5");
    expect(stored[0]).toContain(
      `EXDATE;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
  });
});
