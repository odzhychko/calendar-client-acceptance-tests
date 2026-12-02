import { addDays, thisWeek } from "../../support/dates.ts";
import { vevent } from "../../support/ical.ts";
import { expect, test, todo } from "../fixtures.ts";
import { editModeLabels } from "../pages/EventPopover.ts";

test.describe("02 Choosing the edit mode", () => {
  test('02-01 Open a middle occurrence — "Edit" is a menu with "this occurrence", "this and future occurrences" and "entire series"', async ({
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
      'Open "Team sync" this Wednesday, a middle occurrence',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        return calendar.openEvent("Team sync");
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
    // Five Wednesdays, from this week on
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: wednesday,
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
      }),
    );

    const popover = await story.step(
      'Open "Team sync" this Wednesday, the first occurrence',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        return calendar.openEvent("Team sync");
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

  todo(
    '02-03 Open an existing exception — the menu offers "this occurrence" and "entire series" only',
  );
  todo(
    "02-04 After choosing a mode, a hint above the title shows it; the mode can't be switched until saving or closing the editor",
  );
  todo(
    '02-05 The save button is a single "Update" button; no scope menu appears when saving',
  );
});
