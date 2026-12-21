import { icalDate, longDate, thisWeek } from "../../support/dates.ts";
import { splitEvent, vevent } from "../../support/ical.ts";
import { expect, test } from "../fixtures.ts";
import { editModeHints } from "../pages/EventPopover.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("04 This occurrence", () => {
  test('04-01 Open a middle occurrence, choose "this occurrence", change a property, save — only that occurrence changes', async ({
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
      'Open Wednesday\'s "Team sync" and choose "Edit this occurrence"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("occurrence");
        await expect(popover.editModeHint).toHaveText(editModeHints.occurrence);
        return popover;
      },
    );

    await story.step(
      'Set the location "Room 2" and click "Update" — the popover closes',
      async () => {
        await popover.locationInput.fill("Room 2");
        await popover.updateButton.click();
        await expect(popover.root).toBeHidden();
      },
    );

    await story.step(
      'Open Wednesday\'s "Team sync" again — it has the location "Room 2"',
      async () => {
        const again = await calendar.openEvent("Team sync", wednesday);
        await expect(again.location).toContainText("Room 2");
        await again.close();
      },
    );

    await story.step(
      'Open Thursday\'s "Team sync" — it has no location',
      async () => {
        const thursday = await calendar.openEvent(
          "Team sync",
          thisWeek("thursday"),
        );
        // Loaded, so that the missing location is not just not shown yet
        await expect(thursday.editMenuButton).toBeVisible();
        await expect(thursday.location).toBeHidden();
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).not.toContain("LOCATION:");
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain(
      `RECURRENCE-ID;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
    expect(exceptions[0]).toContain("LOCATION:Room 2");
  });

  test('04-02 Open the first occurrence, choose "this occurrence", change the title, save — only the first occurrence changes; the series keeps its start date', async ({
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
      'Open Monday\'s "Team sync", the first occurrence, and choose "Edit this occurrence"',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        const popover = await calendar.openEvent("Team sync", monday);
        await popover.startEditing("occurrence");
        return popover;
      },
    );

    await story.step(
      'Change the title to "Kick-off" and click "Update" — the popover closes',
      async () => {
        await popover.title.fill("Kick-off");
        await popover.updateButton.click();
        await expect(popover.root).toBeHidden();
      },
    );

    await story.step(
      'Monday shows "Kick-off" at 2:00 PM, Tuesday to Friday "Team sync"',
      async () => {
        await expect(calendar.event("Kick-off")).toHaveAccessibleName(
          `Kick-off, ${longDate(monday)} at 2:00 PM to 3:00 PM`,
        );
        await expect(calendar.event("Team sync")).toHaveCount(4);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(monday)}T140000`,
    );
    expect(series).toContain("SUMMARY:Team sync");
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain(
      `RECURRENCE-ID;TZID=Europe/Berlin:${icalDate(monday)}T140000`,
    );
    expect(exceptions[0]).toContain("SUMMARY:Kick-off");
  });

  test('04-03 In "this occurrence", the recurrence and calendar pickers are read-only', async ({
    caldav,
    calendar,
    story,
  }) => {
    // A second calendar, so that the calendar picker could offer a choice
    await caldav.createCalendar("work", "Work");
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
    await calendar.goto("timeGridWeek", wednesday);

    const popover = await story.step(
      'Open Wednesday\'s "Team sync" and choose "Edit this occurrence" — the calendar and the recurrence cannot be changed',
      async () => {
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("occurrence");
        await expect(popover.title).toBeEditable();
        await expect(popover.calendarPicker).toBeDisabled();
        await expect(popover.recurrenceSummary).toContainText("Daily");
        await expect(popover.editRecurrenceButton).toBeHidden();
        return popover;
      },
    );

    await story.step(
      'For comparison: close, open it again and choose "Edit entire series" — both can be changed there',
      async () => {
        await popover.close();
        const series = await calendar.openEvent("Team sync", wednesday);
        await series.startEditing("series");
        await expect(series.calendarPicker).toBeEnabled();
        await expect(series.editRecurrenceButton).toBeVisible();
      },
    );
  });

  test('04-04 Re-open an existing exception with "this occurrence", edit it again, save — just that exception updates', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week at 14:00; Wednesday's
    // occurrence was moved to 16:00 and renamed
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
      'Open Wednesday\'s "Team sync (moved)" and choose "Edit this occurrence"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync (moved)");
        await popover.startEditing("occurrence");
        await expect(popover.title).toHaveValue("Team sync (moved)");
        return popover;
      },
    );

    await story.step(
      'Change the title to "Team sync with Anna" and click "Update" — the popover closes',
      async () => {
        await popover.title.fill("Team sync with Anna");
        await popover.updateButton.click();
        await expect(popover.root).toBeHidden();
      },
    );

    await story.step(
      'Wednesday shows "Team sync with Anna", still at 4:00 PM; the other days "Team sync"',
      async () => {
        await expect(
          calendar.event("Team sync with Anna"),
        ).toHaveAccessibleName(
          `Team sync with Anna, ${longDate(wednesday)} at 4:00 PM to 5:00 PM`,
        );
        await expect(calendar.event("Team sync")).toHaveCount(4);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toContain("SUMMARY:Team sync");
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain("SUMMARY:Team sync with Anna");
    expect(exceptions[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(wednesday)}T160000`,
    );
  });
});
