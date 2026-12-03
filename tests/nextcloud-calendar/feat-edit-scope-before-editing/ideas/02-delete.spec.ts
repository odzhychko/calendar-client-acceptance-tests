import { icalDate, thisWeek } from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { expect, test } from "../../fixtures.ts";
import { deleteLabels } from "../../pages/EventPopover.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("02 Delete", () => {
  test('"Delete this and future" from Wednesday when Thursday\'s occurrence was changed — the changed occurrence goes too', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week; Thursday's occurrence was
    // moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    const thursday = thisWeek("thursday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
        exceptions: [
          {
            occurrence: thursday,
            from: "16:00",
            to: "17:00",
            summary: "Team sync (moved)",
          },
        ],
      }),
    );

    const popover = await story.step(
      'Open Wednesday\'s "Team sync" — Thursday\'s is "Team sync (moved)" at 4:00 PM',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        await expect(
          calendar.event("Team sync (moved)", thursday),
        ).toBeVisible();
        return calendar.openEvent("Team sync", wednesday);
      },
    );

    await story.step(
      'Click "Actions" → "Delete this and future occurrences" — Wednesday to Friday disappear, "Team sync (moved)" included',
      async () => {
        await popover.delete("future");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync")).toHaveCount(2);
        await expect(calendar.event("Team sync (moved)")).toHaveCount(0);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toMatch(/^RRULE:FREQ=DAILY;UNTIL=\d{8}T\d{6}Z\r?$/m);
    expect(exceptions).toHaveLength(0);
  });

  test('Click "Actions" on the first occurrence — it offers "Delete this occurrence" and "Delete entire series" only', async ({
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

    await story.step(
      'Open Monday\'s "Team sync", the first occurrence, and click "Actions" — no "Delete this and future occurrences"',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        const popover = await calendar.openEvent("Team sync", monday);
        await popover.actionsButton.click();
        await expect(
          popover.actionsMenuItems.filter({ hasText: "Delete" }),
        ).toHaveText([deleteLabels.occurrence, deleteLabels.series]);
      },
    );
  });

  // https://github.com/nextcloud/calendar/issues/8991: "Delete this
  // occurrence" was missing on the first occurrence, and again on the next one
  // once the first was deleted
  test('With Monday deleted, delete Tuesday, now the first occurrence, with "Delete this occurrence" — only Tuesday disappears', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week; Monday's occurrence was
    // deleted, e.g. by another client
    const monday = thisWeek("monday");
    const tuesday = thisWeek("tuesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: monday,
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
        deletedOccurrences: [monday],
      }),
    );

    const popover = await story.step(
      'Open Tuesday\'s "Team sync", now the first occurrence, and click "Actions" — it offers "Delete this occurrence"',
      async () => {
        await calendar.goto("timeGridWeek", tuesday);
        await expect(calendar.event("Team sync")).toHaveCount(4);
        const popover = await calendar.openEvent("Team sync", tuesday);
        await popover.actionsButton.click();
        await expect(
          popover.actionsMenuItems.filter({ hasText: deleteLabels.occurrence }),
        ).toBeVisible();
        return popover;
      },
    );

    await story.step(
      'Click "Delete this occurrence" — only Tuesday disappears; Wednesday to Friday remain',
      async () => {
        await popover.chooseDelete("occurrence");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync", tuesday)).toHaveCount(0);
        await expect(calendar.event("Team sync")).toHaveCount(3);
      },
    );

    // The series is unchanged, with Monday and Tuesday deleted
    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(monday)}T140000`,
    );
    expect(stored[0]).toMatch(/^RRULE:FREQ=DAILY;COUNT=5\r?$/m);
    for (const date of [monday, tuesday]) {
      expect(stored[0]).toMatch(
        new RegExp(`^EXDATE[^:\\n]*:[^\\n]*${icalDate(date)}T140000`, "m"),
      );
    }
  });

  test('Delete the last remaining occurrence with "Delete this occurrence" — the event is deleted', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Monday and Tuesday this week; Monday's occurrence was deleted
    const monday = thisWeek("monday");
    const tuesday = thisWeek("tuesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: monday,
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=2",
        deletedOccurrences: [monday],
      }),
    );

    const popover = await story.step(
      'Open Tuesday\'s "Team sync", the only one left',
      async () => {
        await calendar.goto("timeGridWeek", tuesday);
        await expect(calendar.event("Team sync")).toHaveCount(1);
        return calendar.openEvent("Team sync", tuesday);
      },
    );

    await story.step(
      'Click "Actions" → "Delete this occurrence" — it disappears',
      async () => {
        await popover.delete("occurrence");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync")).toHaveCount(0);
      },
    );

    // No event without occurrences left behind
    expect(await caldav.findEvents("Team sync")).toHaveLength(0);
  });

  test('Choose "this and future", change the title without saving, then delete "this occurrence" — only that occurrence is removed; the series is not split', async ({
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
      'Open Wednesday\'s "Team sync", choose "Edit this and future occurrences" and change the title to "Team sync (new)" without saving',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("future");
        await popover.title.fill("Team sync (new)");
        return popover;
      },
    );

    await story.step(
      'Click "Actions" → "Delete this occurrence" — Wednesday\'s disappears without asking; the other days are still "Team sync"',
      async () => {
        await popover.delete("occurrence");
        await expect(popover.root).toBeHidden();
        await expect(popover.discardChangesDialog).toBeHidden();
        await expect(calendar.event("Team sync", wednesday)).toHaveCount(0);
        await expect(calendar.event("Team sync")).toHaveCount(4);
        await expect(calendar.event("Team sync (new)")).toHaveCount(0);
      },
    );

    expect(await caldav.findEvents("Team sync (new)")).toHaveLength(0);
    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain("RRULE:FREQ=DAILY;COUNT=5");
    expect(stored[0]).toContain(
      `EXDATE;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
  });
});
