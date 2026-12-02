import { thisWeek } from "../../support/dates.ts";
import { splitEvent, vevent } from "../../support/ical.ts";
import { expect, test } from "../fixtures.ts";
import { editModeHints, editModeLabels } from "../pages/EventPopover.ts";

test.describe("02 Choosing the edit mode", () => {
  test('02-01 Open a middle occurrence — "Edit" is a menu with "this occurrence", "this and future occurrences" and "entire series"', async ({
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
      'Open Wednesday\'s "Team sync", a middle occurrence',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        return calendar.openEvent("Team sync", wednesday);
      },
    );

    await story.step(
      'Open the "Edit" menu — it offers all three edit modes',
      async () => {
        await popover.editMenuButton.click();
        await expect(popover.editModeOptions).toHaveText([
          editModeLabels.occurrence,
          editModeLabels.future,
          editModeLabels.series,
        ]);
      },
    );
  });

  test('02-02 Open the first occurrence — the menu offers "this occurrence" and "entire series" only', async ({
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
      'Open Monday\'s "Team sync", the first occurrence',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        return calendar.openEvent("Team sync", monday);
      },
    );

    await story.step(
      'Open the "Edit" menu — it offers "this occurrence" and "entire series" only',
      async () => {
        await popover.editMenuButton.click();
        await expect(popover.editModeOptions).toHaveText([
          editModeLabels.occurrence,
          editModeLabels.series,
        ]);
      },
    );
  });

  test('02-03 Open an existing exception — the menu offers "this occurrence" and "entire series" only', async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week at 14:00; Wednesday's
    // occurrence was moved to 16:00
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
        exceptions: [{ occurrence: wednesday, from: "16:00", to: "17:00" }],
      }),
    );

    const popover = await story.step(
      'Open Wednesday\'s "Team sync", moved to 4:00 PM',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        return calendar.openEvent("Team sync", wednesday);
      },
    );

    await story.step(
      'Open the "Edit" menu — it offers "this occurrence" and "entire series" only',
      async () => {
        await popover.editMenuButton.click();
        await expect(popover.editModeOptions).toHaveText([
          editModeLabels.occurrence,
          editModeLabels.series,
        ]);
      },
    );
  });

  test("02-04 After choosing a mode, a hint above the title shows it; the mode can't be switched until saving or closing the editor", async ({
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
    await calendar.goto("timeGridWeek", wednesday);

    const popover = await story.step(
      'Open Wednesday\'s "Team sync" and choose "Edit this occurrence" — the hint says so, and there is no "Edit" menu to switch',
      async () => {
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("occurrence");
        await expect(popover.editModeHint).toHaveText(editModeHints.occurrence);
        await expect(popover.editMenuButton).toBeHidden();
        return popover;
      },
    );

    const reopened = await story.step(
      'Close the editor, open the occurrence again and choose "Edit this and future occurrences" — the hint says so',
      async () => {
        await popover.close();
        const reopened = await calendar.openEvent("Team sync", wednesday);
        await reopened.startEditing("future");
        await expect(reopened.editModeHint).toHaveText(editModeHints.future);
        await expect(reopened.editMenuButton).toBeHidden();
        return reopened;
      },
    );

    await story.step(
      'Close the editor, open the occurrence again and choose "Edit entire series" — the hint says so',
      async () => {
        await reopened.close();
        const again = await calendar.openEvent("Team sync", wednesday);
        await again.startEditing("series");
        await expect(again.editModeHint).toHaveText(editModeHints.series);
        await expect(again.editMenuButton).toBeHidden();
      },
    );
  });

  test('02-05 The save button is a single "Update" button; no scope menu appears when saving', async ({
    caldav,
    calendar,
    page,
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
      'Open Wednesday\'s "Team sync", choose "Edit this occurrence" and change the title to "Team sync with Anna"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Team sync", wednesday);
        await popover.startEditing("occurrence");
        await popover.title.fill("Team sync with Anna");
        return popover;
      },
    );

    await story.step(
      'The footer has a single "Update" button, not a menu',
      async () => {
        await expect(popover.updateButton).toBeVisible();
        await expect(popover.updateButton).not.toHaveAttribute("aria-haspopup");
      },
    );

    await story.step(
      'Click "Update" — it saves right away, no scope menu appears',
      async () => {
        await popover.updateButton.click();
        await expect(popover.editMenuButton).toBeVisible();
        await expect(page.getByRole("menu")).toHaveCount(0);
      },
    );

    await story.step(
      'Close the popover — Wednesday shows "Team sync with Anna", the other days "Team sync"',
      async () => {
        await popover.close();
        await expect(
          calendar.event("Team sync with Anna", wednesday),
        ).toBeVisible();
        await expect(calendar.event("Team sync")).toHaveCount(4);
      },
    );

    const stored = await caldav.findEvents("Team sync");
    expect(stored).toHaveLength(1);
    const { exceptions } = splitEvent(stored[0]);
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain("SUMMARY:Team sync with Anna");
  });
});
