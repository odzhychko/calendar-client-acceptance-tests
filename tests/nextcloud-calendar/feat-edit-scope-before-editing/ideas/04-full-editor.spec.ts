import { icalDate, thisWeek } from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { knownBug } from "../../../support/known-bug.ts";
import { expect, test } from "../../fixtures.ts";
import { editModeHints } from "../../pages/EventPopover.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("04 Full editor", () => {
  test(
    'Choose "this and future" in the popover, click "More details", change the title and click "Update" — the series is split from that occurrence',
    knownBug(
      "branch",
      'After choosing a mode in the popover, "More details" opens the full editor read-only and drops the changes made in the popover (see bugs/07)',
    ),
    async ({ caldav, calendar, story }) => {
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

      const editor = await story.step(
        'Open Wednesday\'s "Team sync", choose "Edit this and future occurrences" and click "More details" — the full editor opens in that mode',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("future");
          const editor = await popover.moreDetails();
          await expect(editor.editModeHint).toHaveText(editModeHints.future);
          return editor;
        },
      );

      await story.step(
        'Change the title to "Team sync (new format)" and click "Update" — Wednesday to Friday are "Team sync (new format)", Monday and Tuesday "Team sync"',
        async () => {
          await editor.title.fill("Team sync (new format)");
          await editor.updateButton.click();
          await expect(editor.root).toBeHidden();
          await expect(calendar.event("Team sync (new format)")).toHaveCount(3);
          await expect(calendar.event("Team sync")).toHaveCount(2);
        },
      );

      const original = await caldav.findEvents("Team sync");
      expect(original).toHaveLength(1);
      expect(original[0]).toMatch(/^RRULE:FREQ=DAILY;UNTIL=\d{8}T\d{6}Z\r?$/m);
      const split = await caldav.findEvents("Team sync (new format)");
      expect(split).toHaveLength(1);
      expect(split[0]).toContain(
        `DTSTART;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
      );
    },
  );

  test(
    'Choose "this occurrence" in the popover, click "More details", change the title and click "Update" — only that occurrence changes',
    knownBug(
      "branch",
      'After choosing a mode in the popover, "More details" opens the full editor read-only and drops the changes made in the popover (see bugs/07)',
    ),
    async ({ caldav, calendar, story }) => {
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

      const editor = await story.step(
        'Open Wednesday\'s "Team sync", choose "Edit this occurrence" and click "More details" — the full editor opens in that mode',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("occurrence");
          const editor = await popover.moreDetails();
          await expect(editor.editModeHint).toHaveText(
            editModeHints.occurrence,
          );
          return editor;
        },
      );

      await story.step(
        'Change the title to "Team sync (remote)" and click "Update" — Wednesday is "Team sync (remote)", the other days "Team sync"',
        async () => {
          await editor.title.fill("Team sync (remote)");
          await editor.updateButton.click();
          await expect(editor.root).toBeHidden();
          await expect(
            calendar.event("Team sync (remote)", wednesday),
          ).toBeVisible();
          await expect(calendar.event("Team sync")).toHaveCount(4);
        },
      );

      const stored = await caldav.findEvents("Team sync");
      expect(stored).toHaveLength(1);
      const { series, exceptions } = splitEvent(stored[0]);
      expect(series).toContain("RRULE:FREQ=DAILY;COUNT=5");
      expect(exceptions).toHaveLength(1);
      expect(exceptions[0]).toContain(
        `RECURRENCE-ID;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
      );
      expect(exceptions[0]).toContain("SUMMARY:Team sync (remote)");
    },
  );

  test('Close the full editor with unsaved changes — "Discard changes?" appears; discarding saves nothing', async ({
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
    // Calendar settings → "Simple event editor" off
    await calendar.setSimpleEditor(false);

    const editor = await story.step(
      'Open Wednesday\'s "Team sync" in the full editor, choose "Edit this occurrence" and change the title to "Team sync (remote)"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const editor = await calendar.openEventInFullEditor(
          "Team sync",
          wednesday,
        );
        await editor.startEditing("occurrence");
        await editor.title.fill("Team sync (remote)");
        return editor;
      },
    );

    await story.step(
      'Click "×" in the top right corner — "Discard changes?" appears',
      async () => {
        await editor.closeButton.click();
        await expect(editor.discardChangesDialog).toBeVisible();
      },
    );

    await story.step(
      'Click "Discard" — the editor closes; every day is still "Team sync"',
      async () => {
        await editor.discardChanges();
        await expect(editor.root).toBeHidden();
        await expect(calendar.event("Team sync")).toHaveCount(5);
        await expect(calendar.event("Team sync (remote)")).toHaveCount(0);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(splitEvent(stored[0]).exceptions).toHaveLength(0);
  });
});
