import {
  icalDate,
  longDate,
  mediumDate,
  thisWeek,
} from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { expect, test } from "../../fixtures.ts";
import { editModeHints, editModeLabels } from "../../pages/EventPopover.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("01 Entire series", () => {
  test('Change the time of a series without changed occurrences in "entire series" — every occurrence moves, without any warning', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
    const friday = thisWeek("friday");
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
      'Open Wednesday\'s "Team sync", choose "Edit entire series" and change the start time to 3:00 PM',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("series");
        await popover.setStartTime("15:00");
        return popover;
      },
    );

    await story.step(
      'Click "Update" — every "Team sync" moves to 3:00 PM, Monday included',
      async () => {
        await popover.updateButton.click();
        await expect(calendar.event("Team sync", monday)).toHaveAccessibleName(
          `Team sync, ${longDate(monday)} at 3:00 PM to 4:00 PM`,
        );
        await expect(calendar.event("Team sync", friday)).toHaveAccessibleName(
          `Team sync, ${longDate(friday)} at 3:00 PM to 4:00 PM`,
        );
        await expect(calendar.event("Team sync")).toHaveCount(5);
        await expect(popover.removeModifiedOccurrencesDialog).toBeHidden();
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(monday)}T150000`,
    );
    expect(series).toContain("RRULE:FREQ=DAILY;COUNT=5");
    expect(exceptions).toHaveLength(0);
  });

  test('Extend a series with a changed occurrence from 5 to 7 occurrences in "entire series" — no "Remove modified occurrences?"; the changed occurrence stays', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week; Wednesday's occurrence was
    // moved to 16:00 and renamed
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: monday,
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
      'Open Monday\'s "Team sync", choose "Edit entire series" and let the recurrence end after 7 occurrences',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        const popover = await calendar.openEvent("Team sync", monday);
        await popover.startEditing("series");
        await popover.endRecurrenceAfter(7);
        await expect(popover.recurrenceSummary).toContainText("7 times");
        return popover;
      },
    );

    await story.step(
      'Click "Update" — saved without asking, the popover closes; Saturday has a "Team sync" too, and Wednesday\'s "Team sync (moved)" stays',
      async () => {
        await popover.updateButton.click();
        // A question would keep the popover open
        await expect(popover.root).toBeHidden();
        await expect(popover.removeModifiedOccurrencesDialog).toBeHidden();
        await expect(
          calendar.event("Team sync", thisWeek("saturday")),
        ).toBeVisible();
        await expect(
          calendar.event("Team sync (moved)", wednesday),
        ).toBeVisible();
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toContain("RRULE:FREQ=DAILY;COUNT=7");
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain("SUMMARY:Team sync (moved)");
  });

  test('"Cancel" in "Remove modified occurrences?", then click outside the popover — "Discard changes?" appears; discarding saves nothing', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week; Thursday's occurrence was
    // moved to 16:00 and renamed
    const monday = thisWeek("monday");
    const thursday = thisWeek("thursday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: monday,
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
      'Open Monday\'s "Team sync", choose "Edit entire series" and let the recurrence end after 2 occurrences',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        const popover = await calendar.openEvent("Team sync", monday);
        await popover.startEditing("series");
        await popover.endRecurrenceAfter(2);
        return popover;
      },
    );

    await story.step(
      'Click "Update", then "Cancel" in "Remove modified occurrences?" — the popover keeps editing',
      async () => {
        await popover.updateButton.click();
        await popover.removeModifiedOccurrencesDialog
          .getByRole("button", { name: "Cancel" })
          .click();
        await expect(popover.removeModifiedOccurrencesDialog).toBeHidden();
        await expect(popover.updateButton).toBeVisible();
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
      'Click "Discard" — the popover closes; Thursday\'s "Team sync (moved)" and the other four days are unchanged',
      async () => {
        await popover.discardChanges();
        await expect(popover.root).toBeHidden();
        await expect(
          calendar.event("Team sync (moved)", thursday),
        ).toBeVisible();
        await expect(calendar.event("Team sync")).toHaveCount(4);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toContain("RRULE:FREQ=DAILY;COUNT=5");
    expect(exceptions).toHaveLength(1);
  });

  test("Open a changed occurrence and choose \"entire series\" — the editor shows the series' title and the first occurrence's date and time", async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week; Wednesday's occurrence was
    // moved to 16:00 and renamed
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: monday,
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
      'Open Wednesday\'s "Team sync (moved)" at 4:00 PM',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        return calendar.openEvent("Team sync (moved)");
      },
    );

    await story.step(
      'Choose "Edit entire series" — the title is "Team sync", the start Monday at 2:00 PM',
      async () => {
        await popover.startEditing("series");
        await expect(popover.editModeHint).toHaveText(editModeHints.series);
        await expect(popover.title).toHaveValue("Team sync");
        await expect(popover.startDate).toHaveValue(mediumDate(monday));
        await expect(popover.startTime).toHaveValue("2:00 PM");
      },
    );
  });

  test('Open a changed occurrence, choose "entire series" and another calendar — the whole series moves, with the changed occurrence', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week, in "Personal"; Wednesday's
    // occurrence was moved to 16:00 and renamed
    await caldav.createCalendar("work", "Work");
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
      "personal",
    );

    await story.step(
      'Open Wednesday\'s "Team sync (moved)", choose "Edit entire series", choose the calendar "Work" and click "Update" — the popover closes; "Team sync" four times, "Team sync (moved)" once',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync (moved)");
        await popover.startEditing("series");
        await popover.chooseCalendar("Work");
        await popover.updateButton.click();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync")).toHaveCount(4);
        await expect(calendar.event("Team sync (moved)")).toHaveCount(1);
      },
    );

    await story.step(
      'Open "Team sync (moved)" again — it is in "Work"',
      async () => {
        const again = await calendar.openEvent("Team sync (moved)");
        await expect(again.calendarPicker).toHaveAccessibleName("Work");
      },
    );

    expect(await caldav.findEvents("Team sync", "personal")).toHaveLength(0);
    const moved = await caldav.findEvents("Team sync", "work");
    expect(moved).toHaveLength(1);
    expect(splitEvent(moved[0]).exceptions).toHaveLength(1);
  });

  // https://github.com/nextcloud/calendar/issues/6201: after deleting the
  // first occurrence, renaming the series from the new first occurrence failed
  // with "Failed to save event"
  test('Delete Monday, the first occurrence, then rename the series from Tuesday in "entire series" — every remaining day gets the new title', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week
    const monday = thisWeek("monday");
    const tuesday = thisWeek("tuesday");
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
      'Open Monday\'s "Team sync", the first occurrence, and click "Actions" › "Delete this occurrence" — Monday disappears',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        const popover = await calendar.openEvent("Team sync", monday);
        await popover.delete("occurrence");
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync", monday)).toHaveCount(0);
        await expect(calendar.event("Team sync")).toHaveCount(4);
      },
    );

    const popover = await story.step(
      'Open Tuesday\'s "Team sync", now the first occurrence, and click "Edit" — the menu offers "this occurrence" and "entire series" only',
      async () => {
        const popover = await calendar.openEvent("Team sync", tuesday);
        await popover.editMenuButton.click();
        await expect(popover.editModeOptions).toHaveText([
          editModeLabels.occurrence,
          editModeLabels.series,
        ]);
        return popover;
      },
    );

    await story.step(
      'Choose "Edit entire series" and change the title to "Daily sync"',
      async () => {
        await popover.startEditing("series");
        await expect(popover.editModeHint).toHaveText(editModeHints.series);
        await popover.title.fill("Daily sync");
      },
    );

    await story.step(
      'Click "Update" — the popover closes; Tuesday to Friday are "Daily sync"; Monday stays deleted',
      async () => {
        await popover.updateButton.click();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Daily sync")).toHaveCount(4);
        await expect(calendar.event("Team sync")).toHaveCount(0);
        await expect(calendar.event("Daily sync", monday)).toHaveCount(0);
      },
    );

    // The series got the new title and still starts on Monday, which stays
    // deleted
    const stored = await caldav.findEvents("Daily sync");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(monday)}T140000`,
    );
    expect(stored[0]).toMatch(/^RRULE:FREQ=DAILY;COUNT=5\r?$/m);
    expect(stored[0]).toMatch(
      new RegExp(`^EXDATE[^:\\n]*:[^\\n]*${icalDate(monday)}T140000`, "m"),
    );
  });
});
