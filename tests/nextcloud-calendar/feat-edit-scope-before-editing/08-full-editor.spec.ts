import {
  icalDate,
  mediumDate,
  thisWeek,
  unixTime,
} from "../../support/dates.ts";
import { splitEvent, vevent } from "../../support/ical.ts";
import { knownBug } from "../../support/known-bug.ts";
import { expect, test } from "../fixtures.ts";
import { editModeHints, editModeLabels } from "../pages/EventPopover.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("08 Full editor", () => {
  test('08-01 With the simple editor turned off, open a recurring occurrence — the full editor opens read-only with an "Edit" menu in the header; choose a mode to start editing', async ({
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
      'Open Wednesday\'s "Team sync" — the full editor opens read-only, with "Edit" in the header',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const editor = await calendar.openEventInFullEditor(
          "Team sync",
          wednesday,
        );
        await expect(editor.root).toContainText("Team sync");
        await expect(editor.editMenuButton).toBeVisible();
        await expect(editor.title).toBeHidden();
        await expect(editor.updateButton).toBeHidden();
        return editor;
      },
    );

    await story.step(
      'Click "Edit" — it offers the three edit modes',
      async () => {
        await editor.editMenuButton.click();
        await expect(editor.editModeOptions).toHaveText([
          editModeLabels.occurrence,
          editModeLabels.future,
          editModeLabels.series,
        ]);
      },
    );

    await story.step(
      'Click "Edit this occurrence" — the editor becomes editable and shows the mode',
      async () => {
        await editor.editModeOptions
          .filter({ hasText: editModeLabels.occurrence })
          .click();
        await expect(editor.editModeHint).toHaveText(editModeHints.occurrence);
        await expect(editor.title).toHaveValue("Team sync");
        await expect(editor.editMenuButton).toBeHidden();
      },
    );

    await story.step(
      'Change the title to "Team sync (remote)" and click "Update" — the editor closes; Wednesday shows the new title, the other days "Team sync"',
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
    const { exceptions } = splitEvent(stored[0]);
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain(
      `RECURRENCE-ID;TZID=Europe/Berlin:${icalDate(wednesday)}T140000`,
    );
    expect(exceptions[0]).toContain("SUMMARY:Team sync (remote)");
  });

  test("08-02 With the simple editor turned off, open a non-recurring event — the full editor opens editable straight away", async ({
    caldav,
    calendar,
    story,
  }) => {
    const monday = thisWeek("monday");
    await caldav.putEvent(
      vevent({ summary: "Lunch", date: monday, from: "12:00", to: "13:00" }),
    );
    // Calendar settings → "Simple event editor" off
    await calendar.setSimpleEditor(false);

    const editor = await story.step(
      'Open "Lunch" on Monday — the full editor opens editable, without "Edit" or a mode hint',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        const editor = await calendar.openEventInFullEditor("Lunch");
        await expect(editor.title).toHaveValue("Lunch");
        await expect(editor.updateButton).toBeVisible();
        await expect(editor.editMenuButton).toBeHidden();
        await expect(editor.editModeHint).toBeHidden();
        return editor;
      },
    );

    await story.step(
      'Change the title to "Team lunch" and click "Update" — the editor closes, the grid shows the new title',
      async () => {
        await editor.title.fill("Team lunch");
        await editor.updateButton.click();
        await expect(editor.root).toBeHidden();
        await expect(calendar.event("Team lunch")).toBeVisible();
      },
    );

    expect(await caldav.findEvents("Lunch")).toHaveLength(0);
    expect(await caldav.findEvents("Team lunch")).toHaveLength(1);
  });

  test(
    '08-03 In the popover, choose a mode, then click "More details" — the full editor opens already in that mode',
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

      const popover = await story.step(
        'Open Wednesday\'s "Team sync" and choose "Edit entire series"',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("series");
          await expect(popover.editModeHint).toHaveText(editModeHints.series);
          return popover;
        },
      );

      const editor = await story.step(
        'Click "More details" — the full editor opens editable, in "entire series"',
        async () => {
          const editor = await popover.moreDetails();
          await expect(editor.editModeHint).toHaveText(editModeHints.series);
          await expect(editor.title).toHaveValue("Team sync");
          await expect(editor.editMenuButton).toBeHidden();
          return editor;
        },
      );

      await story.step(
        'Set the location "Room 2" and click "Update" — the editor closes',
        async () => {
          await editor.locationInput.fill("Room 2");
          await editor.updateButton.click();
          await expect(editor.root).toBeHidden();
        },
      );

      await story.step(
        'Open Thursday\'s "Team sync" — it is in "Room 2" too',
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
      expect(series).toContain("LOCATION:Room 2");
      expect(exceptions).toHaveLength(0);
    },
  );

  test('08-04 In the popover\'s view mode, click "More details" on a recurring occurrence — the full editor opens read-only with the "Edit" menu', async ({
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
      'Open Wednesday\'s "Team sync"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await expect(popover.editMenuButton).toBeVisible();
        return popover;
      },
    );

    await story.step(
      'Click "More details" — the full editor opens read-only, with "Edit" in the header',
      async () => {
        const editor = await popover.moreDetails();
        await expect(editor.root).toContainText("Team sync");
        await expect(editor.editMenuButton).toBeVisible();
        await expect(editor.title).toBeHidden();
        await expect(editor.updateButton).toBeHidden();
        await expect(editor.editModeHint).toBeHidden();
      },
    );
  });

  test('08-05 Open a recurring event via a direct link to the full editor — it opens read-only with the "Edit" menu', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    const uid = await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
      }),
    );

    const editor = await story.step(
      'Open the link to Wednesday\'s "Team sync" in the full editor — it opens read-only, with "Edit" in the header',
      async () => {
        const editor = await calendar.gotoFullEditor(
          "timeGridWeek",
          wednesday,
          caldav.objectPath(uid),
          unixTime(wednesday, "14:00"),
        );
        await expect(editor.root).toContainText("Team sync");
        await expect(editor.root).toContainText(
          `${mediumDate(wednesday)} 2:00 PM`,
        );
        await expect(editor.editMenuButton).toBeVisible();
        await expect(editor.title).toBeHidden();
        await expect(editor.updateButton).toBeHidden();
        return editor;
      },
    );

    await story.step(
      'Click "Edit" — it offers the three edit modes',
      async () => {
        await editor.editMenuButton.click();
        await expect(editor.editModeOptions).toHaveText([
          editModeLabels.occurrence,
          editModeLabels.future,
          editModeLabels.series,
        ]);
      },
    );
  });
});
