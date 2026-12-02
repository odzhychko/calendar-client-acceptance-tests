import {
  addDays,
  icalDate,
  longDate,
  mediumDate,
  thisWeek,
} from "../../support/dates.ts";
import { splitEvent, vevent } from "../../support/ical.ts";
import { expect, test } from "../fixtures.ts";
import { editModeHints } from "../pages/EventPopover.ts";

// All events are around the current week; times are in the browser's time zone.

test.describe("03 Entire series", () => {
  test('03-01 Open a middle occurrence, choose "entire series", change a non-date property (e.g. location), save — the change applies to the whole series', async ({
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
      'Open "Team sync" this Wednesday and choose "Edit entire series"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync");
        await popover.startEditing("series");
        await expect(popover.editModeHint).toHaveText(editModeHints.series);
        return popover;
      },
    );

    await story.step(
      'Set the location "Room 1" and click "Update"',
      async () => {
        await popover.locationInput.fill("Room 1");
        await popover.updateButton.click();
        await expect(popover.editMenuButton).toBeVisible();
      },
    );

    await story.step(
      'Open "Team sync" next Wednesday — it has the location "Room 1"',
      async () => {
        await popover.close();
        await calendar.goto("timeGridWeek", addDays(wednesday, 7));
        const next = await calendar.openEvent("Team sync");
        await expect(next.location).toContainText("Room 1");
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toContain("LOCATION:Room 1");
    expect(exceptions).toHaveLength(0);
  });

  test('03-02 Choose "entire series" — the editor shows the series\' first occurrence date, and the hint says dates refer to the first occurrence', async ({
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
      'Open "Team sync" this Wednesday',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        return calendar.openEvent("Team sync");
      },
    );

    await story.step(
      'Choose "Edit entire series" — the editor shows the first occurrence, two weeks ago, and says dates refer to it',
      async () => {
        await popover.startEditing("series");
        await expect(popover.startDate).toHaveValue(mediumDate(firstWednesday));
        await expect(popover.editModeHint).toHaveText(editModeHints.series);
      },
    );
  });

  test('03-03 In "entire series", change the time, save — the whole series moves, past occurrences included, without any warning; an existing exception keeps its own time and title', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Five Wednesdays at 14:00, from two weeks ago to in two weeks;
    // next week's occurrence was moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    const firstWednesday = addDays(wednesday, -14);
    const nextWednesday = addDays(wednesday, 7);
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: firstWednesday,
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
        exceptions: [
          {
            occurrence: nextWednesday,
            from: "16:00",
            to: "17:00",
            summary: "Team sync (moved)",
          },
        ],
      }),
    );

    const popover = await story.step(
      'Open "Team sync" this Wednesday and choose "Edit entire series"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync");
        await popover.startEditing("series");
        return popover;
      },
    );

    await story.step("Change the start time to 10:00", async () => {
      await popover.setStartTime("10:00");
      await expect(popover.startTime).toHaveValue("10:00 AM");
    });

    await story.step(
      'Click "Update" — it saves without any warning',
      async () => {
        await popover.updateButton.click();
        // Either the warning shows up or the popover returns to view mode
        await expect(
          popover.removeModifiedOccurrencesDialog.or(popover.editMenuButton),
        ).toBeVisible();
        await expect(popover.removeModifiedOccurrencesDialog).toBeHidden();
      },
    );

    await story.step('This Wednesday "Team sync" is at 10:00', async () => {
      await popover.close();
      await expect(calendar.event("Team sync")).toHaveAccessibleName(
        `Team sync, ${longDate(wednesday)} at 10:00 AM to 11:00 AM`,
      );
    });

    await story.step(
      'Two weeks ago, the first "Team sync" is at 10:00 too',
      async () => {
        await calendar.goto("timeGridWeek", firstWednesday);
        await expect(calendar.event("Team sync")).toHaveAccessibleName(
          `Team sync, ${longDate(firstWednesday)} at 10:00 AM to 11:00 AM`,
        );
      },
    );

    await story.step(
      'Next Wednesday "Team sync (moved)" keeps 16:00 and its title',
      async () => {
        await calendar.goto("timeGridWeek", nextWednesday);
        await expect(calendar.event("Team sync (moved)")).toHaveAccessibleName(
          `Team sync (moved), ${longDate(nextWednesday)} at 4:00 PM to 5:00 PM`,
        );
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(firstWednesday)}T100000`,
    );
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain("SUMMARY:Team sync (moved)");
    expect(exceptions[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(nextWednesday)}T160000`,
    );
  });

  test('03-04 In "entire series", change the recurrence so an existing exception no longer fits — "Remove modified occurrences?" appears; Cancel keeps the editor open with nothing saved; Save removes the exception', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Five Wednesdays at 14:00, from two weeks ago to in two weeks;
    // next week's occurrence was moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    const firstWednesday = addDays(wednesday, -14);
    const nextWednesday = addDays(wednesday, 7);
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: firstWednesday,
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
        exceptions: [
          {
            occurrence: nextWednesday,
            from: "16:00",
            to: "17:00",
            summary: "Team sync (moved)",
          },
        ],
      }),
    );

    const popover = await story.step(
      'Open "Team sync" two weeks ago, the first occurrence, and choose "Edit entire series"',
      async () => {
        await calendar.goto("timeGridWeek", firstWednesday);
        const popover = await calendar.openEvent("Team sync");
        await popover.startEditing("series");
        return popover;
      },
    );

    await story.step(
      "Let the recurrence end after 2 occurrences — next week's modified occurrence no longer fits",
      async () => {
        await popover.endRecurrenceAfter(2);
        await expect(popover.recurrenceSummary).toContainText("2 times");
      },
    );

    await story.step(
      'Click "Update" — "Remove modified occurrences?" appears',
      async () => {
        await popover.updateButton.click();
        await expect(popover.removeModifiedOccurrencesDialog).toBeVisible();
        await expect(popover.removeModifiedOccurrencesDialog).toContainText(
          "1 modified occurrence no longer matches the new recurrence and will be removed.",
        );
      },
    );

    await story.step(
      'Click "Cancel" — the editor stays open with the changes',
      async () => {
        await popover.removeModifiedOccurrencesDialog
          .getByRole("button", { name: "Cancel" })
          .click();
        await expect(popover.removeModifiedOccurrencesDialog).toBeHidden();
        await expect(popover.updateButton).toBeVisible();
        await expect(popover.recurrenceSummary).toContainText("2 times");
      },
    );

    const afterCancel = splitEvent((await caldav.findEvents("Team sync"))[0]);
    expect(afterCancel.series).toContain("RRULE:FREQ=WEEKLY;COUNT=5");
    expect(afterCancel.exceptions).toHaveLength(1);

    await story.step(
      'Click "Update" again and confirm with "Save"',
      async () => {
        await popover.updateButton.click();
        await popover.removeModifiedOccurrencesDialog
          .getByRole("button", { name: "Save" })
          .click();
        await expect(popover.removeModifiedOccurrencesDialog).toBeHidden();
        await expect(popover.updateButton).toBeHidden();
      },
    );

    await story.step('Next Wednesday "Team sync (moved)" is gone', async () => {
      await calendar.goto("timeGridWeek", nextWednesday);
      await expect(calendar.event("Team sync (moved)")).toHaveCount(0);
    });

    const afterSave = splitEvent((await caldav.findEvents("Team sync"))[0]);
    expect(afterSave.series).toContain("RRULE:FREQ=WEEKLY;COUNT=2");
    expect(afterSave.exceptions).toHaveLength(0);
  });

  test('03-05 Move the series to another calendar in "entire series" — the whole series moves, no duplicates left behind', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Five Wednesdays, from two weeks ago to in two weeks, in "Personal";
    // next week's occurrence was moved to 16:00
    await caldav.createCalendar("work", "Work");
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: addDays(wednesday, -14),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
        exceptions: [
          { occurrence: addDays(wednesday, 7), from: "16:00", to: "17:00" },
        ],
      }),
      "personal",
    );

    const popover = await story.step(
      'Open "Team sync" this Wednesday and choose "Edit entire series"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync");
        await popover.startEditing("series");
        return popover;
      },
    );

    await story.step(
      'Choose the calendar "Work" and click "Update"',
      async () => {
        await popover.chooseCalendar("Work");
        await popover.updateButton.click();
        await expect(popover.editMenuButton).toBeVisible();
        await expect(popover.calendarPicker).toHaveAccessibleName("Work");
      },
    );

    await story.step(
      'The grid shows "Team sync" once this week and once next week',
      async () => {
        await popover.close();
        await expect(calendar.event("Team sync")).toHaveCount(1);
        await calendar.goto("timeGridWeek", addDays(wednesday, 7));
        await expect(calendar.event("Team sync")).toHaveCount(1);
      },
    );

    expect(await caldav.findEvents("Team sync", "personal")).toHaveLength(0);
    const moved = await caldav.findEvents("Team sync", "work");
    expect(moved).toHaveLength(1);
    const { series, exceptions } = splitEvent(moved[0]);
    expect(series).toContain("RRULE:FREQ=WEEKLY;COUNT=5");
    expect(exceptions).toHaveLength(1);
  });

  test('03-06 Open an existing exception, choose "entire series", change the title, save — the series changes', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Five Wednesdays at 14:00, from two weeks ago to in two weeks;
    // next week's occurrence was moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    const nextWednesday = addDays(wednesday, 7);
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: addDays(wednesday, -14),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
        exceptions: [
          {
            occurrence: nextWednesday,
            from: "16:00",
            to: "17:00",
            summary: "Team sync (moved)",
          },
        ],
      }),
    );

    const popover = await story.step(
      'Open "Team sync (moved)" next Wednesday and choose "Edit entire series" — the editor shows the series\' title',
      async () => {
        await calendar.goto("timeGridWeek", nextWednesday);
        const popover = await calendar.openEvent("Team sync (moved)");
        await popover.startEditing("series");
        await expect(popover.editModeHint).toHaveText(editModeHints.series);
        await expect(popover.title).toHaveValue("Team sync");
        return popover;
      },
    );

    await story.step(
      'Change the title to "Weekly sync" and click "Update"',
      async () => {
        await popover.title.fill("Weekly sync");
        await popover.updateButton.click();
        await expect(popover.updateButton).toBeHidden();
      },
    );

    await story.step('This Wednesday shows "Weekly sync"', async () => {
      await calendar.goto("timeGridWeek", wednesday);
      await expect(calendar.event("Weekly sync")).toBeVisible();
    });

    const stored = await caldav.findEvents("Weekly sync");
    expect(stored).toHaveLength(1);
    expect(splitEvent(stored[0]).series).toContain("SUMMARY:Weekly sync");
  });
});
