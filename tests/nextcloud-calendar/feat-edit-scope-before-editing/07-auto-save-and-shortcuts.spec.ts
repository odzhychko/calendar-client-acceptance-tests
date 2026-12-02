import { icalDate, thisWeek } from "../../support/dates.ts";
import { splitEvent, vevent } from "../../support/ical.ts";
import { knownBug } from "../../support/known-bug.ts";
import { expect, test } from "../fixtures.ts";
import { editModeHints } from "../pages/EventPopover.ts";

// All events are in the current week; times are in the browser's time zone.

// 07-02, 07-03 and 07-05 fail: nothing is saved when leaving the editor. The
// guards that save (beforeRouteLeave and beforeRouteUpdate) are in
// src/mixins/EditorMixin.js, but Vue Router reads guards only from the route
// component's own options (extractComponentsGuards), not from its mixins. Not
// new in the PR (main has the same mixin), but the PR's auto-save in the chosen
// mode relies on these guards.

test.describe("07 Auto-save and shortcuts", () => {
  test('07-01 Edit an occurrence in the popover (any mode), then click outside it — "Discard changes?" appears', async ({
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
      'Open Wednesday\'s "Team sync", choose "Edit this occurrence" and change the title to "Team sync (remote)"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("occurrence");
        await expect(popover.editModeHint).toHaveText(editModeHints.occurrence);
        await popover.title.fill("Team sync (remote)");
        return popover;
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
      'Click "Discard" — the popover closes and every day still shows "Team sync"',
      async () => {
        await popover.discardChanges();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Team sync")).toHaveCount(5);
        await expect(calendar.event("Team sync (remote)")).toHaveCount(0);
      },
    );

    expect(await caldav.findEvents("Team sync (remote)")).toHaveLength(0);
    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    expect(splitEvent(stored[0]).exceptions).toHaveLength(0);
  });

  test(
    "07-02 Edit an occurrence in the popover (any mode), then press the browser's Back button — the changes are saved in the chosen mode, without asking again",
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

      const popover = await story.step(
        'Open Wednesday\'s "Team sync", choose "Edit this and future occurrences" and change the title to "Team sync (new format)"',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("future");
          await expect(popover.editModeHint).toHaveText(editModeHints.future);
          await popover.title.fill("Team sync (new format)");
          return popover;
        },
      );

      await story.step(
        'Press the browser\'s Back button — the popover closes without asking; Wednesday to Friday show "Team sync (new format)", Monday and Tuesday "Team sync"',
        async () => {
          await calendar.back();
          await expect(popover.root).toBeHidden();
          await expect(popover.discardChangesDialog).toBeHidden();
          await expect(calendar.event("Team sync (new format)")).toHaveCount(3);
          await expect(calendar.event("Team sync")).toHaveCount(2);
        },
      );

      // Split as "this and future" saves: the original series ends before
      // Wednesday, a new one starts on Wednesday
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
    "07-03 Open event A, then event B; edit B, then press Back to return to A — B's changes are saved before A opens",
    knownBug(
      "base",
      "Saving on leaving the editor never runs: its route guards are in a mixin, where Vue Router does not look for them",
    ),
    async ({ caldav, calendar, story }) => {
      // Event A: a single event on Monday
      const monday = thisWeek("monday");
      await caldav.putEvent(
        vevent({ summary: "Lunch", date: monday, from: "12:00", to: "13:00" }),
      );
      // Event B: every day from Monday to Friday this week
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

      const popover = await story.step('Open "Lunch" on Monday', async () => {
        await calendar.goto("timeGridWeek", monday);
        const popover = await calendar.openEvent("Lunch");
        await expect(popover.root).toContainText("Lunch");
        return popover;
      });

      await story.step(
        'Open Friday\'s "Team sync", choose "Edit entire series" and change the title to "Daily sync"',
        async () => {
          await calendar.openEvent("Team sync", friday);
          await popover.startEditing("series");
          await expect(popover.editModeHint).toHaveText(editModeHints.series);
          await popover.title.fill("Daily sync");
        },
      );

      await story.step(
        'Press the browser\'s Back button — "Lunch" opens again, and every day shows "Daily sync"',
        async () => {
          await calendar.back();
          await expect(popover.root).toContainText("Lunch");
          await expect(popover.editButton).toBeVisible();
          await expect(calendar.event("Daily sync")).toHaveCount(5);
          await expect(calendar.event("Team sync")).toHaveCount(0);
        },
      );

      expect(await caldav.findEvents("Team sync")).toHaveLength(0);
      const stored = await caldav.findEvents("Daily sync");
      expect(stored).toHaveLength(1);
      expect(stored[0]).toContain("RRULE:FREQ=DAILY;COUNT=5");
      expect(splitEvent(stored[0]).exceptions).toHaveLength(0);
    },
  );

  test("07-04 In a recurring event, Ctrl+Enter saves in the chosen mode", async ({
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
      'Open Wednesday\'s "Team sync", choose "Edit this occurrence" and change the title to "Team sync (remote)"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("occurrence");
        await expect(popover.editModeHint).toHaveText(editModeHints.occurrence);
        await popover.title.fill("Team sync (remote)");
        return popover;
      },
    );

    await story.step(
      'Press Ctrl+Enter — the popover closes; Wednesday shows "Team sync (remote)", the other days "Team sync"',
      async () => {
        await popover.saveWithShortcut();
        await expect(popover.root).toBeHidden();
        await expect(
          calendar.event("Team sync (remote)", wednesday),
        ).toBeVisible();
        await expect(calendar.event("Team sync")).toHaveCount(4);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toMatch(/^SUMMARY:Team sync\r?$/m);
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain(
      `RECURRENCE-ID;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
    expect(exceptions[0]).toContain("SUMMARY:Team sync (remote)");
  });

  test(
    "07-05 After saving in the popover, it returns to view mode; choose a mode again (it can differ), edit, press Back — the changes are saved in the new mode",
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

      const popover = await story.step(
        'Open Wednesday\'s "Team sync", choose "Edit entire series", set the location "Room 2" and click "Update" — the popover returns to view mode',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("series");
          await popover.locationInput.fill("Room 2");
          await popover.updateButton.click();
          await expect(popover.editMenuButton).toBeVisible();
          await expect(popover.location).toContainText("Room 2");
          return popover;
        },
      );

      await story.step(
        'Click "Edit" → "Edit this occurrence" and change the title to "Team sync (remote)"',
        async () => {
          await popover.startEditing("occurrence");
          await expect(popover.editModeHint).toHaveText(
            editModeHints.occurrence,
          );
          await popover.title.fill("Team sync (remote)");
        },
      );

      await story.step(
        'Press the browser\'s Back button — the popover closes; Wednesday shows "Team sync (remote)", the other days "Team sync"',
        async () => {
          await calendar.back();
          await expect(popover.root).toBeHidden();
          await expect(
            calendar.event("Team sync (remote)", wednesday),
          ).toBeVisible();
          await expect(calendar.event("Team sync")).toHaveCount(4);
        },
      );

      await story.step(
        'Open Thursday\'s "Team sync" — it is in "Room 2"',
        async () => {
          const thursday = await calendar.openEvent(
            "Team sync",
            thisWeek("thursday"),
          );
          await expect(thursday.location).toContainText("Room 2");
        },
      );

      const stored = await caldav.findEvents("Team sync");
      expect(stored).toHaveLength(1);
      const { series, exceptions } = splitEvent(stored[0]);
      expect(series).toMatch(/^SUMMARY:Team sync\r?$/m);
      expect(series).toContain("LOCATION:Room 2");
      expect(exceptions).toHaveLength(1);
      expect(exceptions[0]).toContain(
        `RECURRENCE-ID;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
      );
      expect(exceptions[0]).toContain("SUMMARY:Team sync (remote)");
    },
  );
});
