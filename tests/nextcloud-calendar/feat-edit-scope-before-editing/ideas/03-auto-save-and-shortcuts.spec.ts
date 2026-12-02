import { icalDate, thisWeek } from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { knownBug } from "../../../support/known-bug.ts";
import { expect, test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("03 Auto-save and shortcuts", () => {
  test('"Cancel" in "Discard changes?" — the popover keeps editing, with the changes', async ({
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
      'Open Wednesday\'s "Team sync", choose "Edit this occurrence", change the title to "Team sync (remote)" and click outside the popover — "Discard changes?" appears',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("occurrence");
        await popover.title.fill("Team sync (remote)");
        await popover.clickOutside();
        await expect(popover.discardChangesDialog).toBeVisible();
        return popover;
      },
    );

    await story.step(
      'Click "Cancel" — the popover is still editing, with the new title',
      async () => {
        await popover.keepEditing();
        await expect(popover.discardChangesDialog).toBeHidden();
        await expect(popover.title).toHaveValue("Team sync (remote)");
        await expect(popover.updateButton).toBeVisible();
      },
    );

    await story.step(
      'Click "Update" — Wednesday shows "Team sync (remote)"',
      async () => {
        await popover.updateButton.click();
        await expect(popover.editMenuButton).toBeVisible();
        await expect(
          calendar.event("Team sync (remote)", wednesday),
        ).toBeVisible();
        await expect(calendar.event("Team sync")).toHaveCount(4);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { exceptions } = splitEvent(stored[0]);
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain(
      `RECURRENCE-ID;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
    expect(exceptions[0]).toContain("SUMMARY:Team sync (remote)");
  });

  test(
    "In the full editor, edit an occurrence, then press the browser's Back button — the changes are saved",
    knownBug(
      "base",
      "Saving on leaving the editor never runs: its route guards are in a mixin, where Vue Router does not look for them",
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

      // Fails like 07-02: the editor's route guards never run
      await story.step(
        'Press the browser\'s Back button — the editor closes without asking; Wednesday shows "Team sync (remote)"',
        async () => {
          await calendar.back();
          await expect(editor.root).toBeHidden();
          await expect(editor.discardChangesDialog).toBeHidden();
          await expect(
            calendar.event("Team sync (remote)", wednesday),
          ).toBeVisible();
        },
      );

      const stored = await caldav.findEvents("Team sync");
      expect(stored).toHaveLength(1);
      const { exceptions } = splitEvent(stored[0]);
      expect(exceptions).toHaveLength(1);
      expect(exceptions[0]).toContain("SUMMARY:Team sync (remote)");
    },
  );
});
