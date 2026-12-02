import { icalDate, thisWeek } from "../../../support/dates.ts";
import { vevent } from "../../../support/ical.ts";
import { expect, test } from "../../fixtures.ts";

// Exploratory session. Charter: "this and future" splits the series. What
// happens to a changed occurrence after the split, and to all-day series?
//
// Found:
// - A changed occurrence after the split is dropped, without a warning. The
//   PR leaves keeping exceptions after a split for a follow-up, but "entire
//   series" asks before dropping exceptions ("Remove modified occurrences?"),
//   "this and future" does not.
// - All-day series split correctly, ending on a date (UNTIL without a time).

test.describe("04 Splitting a series", () => {
  test('"This and future" on a series with a changed occurrence after the split', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week; Thursday's occurrence is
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
      'Open Wednesday\'s "Team sync" — Thursday\'s is moved to 4:00 PM as "Team sync (moved)"; choose "Edit this and future occurrences" and change the title to "Team sync (new)"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        await expect(
          calendar.event("Team sync (moved)", thursday),
        ).toBeVisible();
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("future");
        await popover.title.fill("Team sync (new)");
        return popover;
      },
    );

    await story.step(
      'Click "Update" — the popover closes without a warning; Wednesday to Friday are "Team sync (new)", Thursday at 2:00 PM: the move to 4:00 PM is gone',
      async () => {
        await popover.updateButton.click();
        await expect(popover.root).toBeHidden();
        await expect(popover.removeModifiedOccurrencesDialog).toBeHidden();
        await expect(calendar.event("Team sync (new)")).toHaveCount(3);
        await expect(calendar.event("Team sync")).toHaveCount(2);
      },
    );

    const original = await caldav.findEvents("Team sync");
    expect(original).toHaveLength(1);
    expect(original[0]).toMatch(/^RRULE:FREQ=DAILY;UNTIL=\d{8}T\d{6}Z\r?$/m);
    const split = await caldav.findEvents("Team sync (new)");
    expect(split).toHaveLength(1);
    expect(split[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
  });

  test('"This and future" on an all-day series', async ({
    caldav,
    calendar,
    story,
  }) => {
    // All day, every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Office day",
        date: thisWeek("monday"),
        allDay: true,
        rrule: "FREQ=DAILY;COUNT=5",
      }),
    );

    await story.step(
      'Open Wednesday\'s "Office day", choose "Edit this and future occurrences", change the title to "Remote day" and click "Update" — Monday and Tuesday stay "Office day"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Office day", wednesday);
        await popover.startEditing("future");
        await popover.title.fill("Remote day");
        await popover.updateButton.click();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Remote day")).toHaveCount(3);
        await expect(calendar.event("Office day")).toHaveCount(2);
      },
    );

    // An all-day series ends on a date, without a time
    const original = await caldav.findEvents("Office day");
    expect(original).toHaveLength(1);
    expect(original[0]).toMatch(/^RRULE:FREQ=DAILY;UNTIL=\d{8}\r?$/m);
    const split = await caldav.findEvents("Remote day");
    expect(split).toHaveLength(1);
    expect(split[0]).toContain(`DTSTART;VALUE=DATE:${icalDate(wednesday)}`);
  });
});
