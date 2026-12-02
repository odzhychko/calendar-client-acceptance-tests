import { icalDate, longDate, thisWeek } from "../../support/dates.ts";
import { vevent } from "../../support/ical.ts";
import { expect, test } from "../fixtures.ts";
import { editModeHints } from "../pages/EventPopover.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("05 This and future", () => {
  test('05-01 Open a middle occurrence, choose "this and future", change a property, save — the original series ends before that date and a new series starts there with the change; both stay in the original calendar', async ({
    caldav,
    calendar,
    story,
  }) => {
    // A second calendar, to check that nothing ends up there
    await caldav.createCalendar("work", "Work");
    // Every day from Monday to Friday this week, in "Personal"
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
      }),
      "personal",
    );

    const popover = await story.step(
      'Open Wednesday\'s "Team sync" and choose "Edit this and future occurrences"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("future");
        await expect(popover.editModeHint).toHaveText(editModeHints.future);
        return popover;
      },
    );

    await story.step(
      'Change the title to "Team sync (new format)" and click "Update" — the editor closes',
      async () => {
        await popover.title.fill("Team sync (new format)");
        await popover.updateButton.click();
        await expect(popover.root).toBeHidden();
      },
    );

    await story.step(
      'Wednesday to Friday show "Team sync (new format)", Monday and Tuesday still "Team sync"',
      async () => {
        await expect(
          calendar.event("Team sync (new format)", wednesday),
        ).toHaveAccessibleName(
          `Team sync (new format), ${longDate(wednesday)} at 2:00 PM to 3:00 PM`,
        );
        await expect(calendar.event("Team sync (new format)")).toHaveCount(3);
        await expect(calendar.event("Team sync")).toHaveCount(2);
      },
    );

    // Two series in "Personal": the original one ending before Wednesday, and
    // a new one starting on Wednesday
    const original = await caldav.findEvents("Team sync", "personal");
    expect(original).toHaveLength(1);
    expect(original[0]).toMatch(/^RRULE:FREQ=DAILY;UNTIL=\d{8}T\d{6}Z\r?$/m);
    const split = await caldav.findEvents("Team sync (new format)", "personal");
    expect(split).toHaveLength(1);
    expect(split[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
    expect(split[0]).toMatch(/^RRULE:FREQ=DAILY/m);
    expect(await caldav.listEvents("work")).toHaveLength(0);
  });

  test('05-02 In "this and future", the recurrence can be edited and the calendar picker is read-only', async ({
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

    const popover = await story.step(
      'Open Wednesday\'s "Team sync" and choose "Edit this and future occurrences" — the calendar cannot be changed',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("future");
        await expect(popover.calendarPicker).toBeDisabled();
        return popover;
      },
    );

    await story.step(
      'Click the recurrence\'s "Edit" — the "Repeat event" dialog opens',
      async () => {
        await popover.editRecurrenceButton.click();
        await expect(popover.recurrenceEditor).toBeVisible();
      },
    );

    await story.step(
      'Let it end after 2 occurrences and click "Set repetition" — the editor shows the new recurrence',
      async () => {
        await popover.setOccurrences(2);
        await expect(popover.recurrenceSummary).toContainText("2 times");
      },
    );
  });
});
