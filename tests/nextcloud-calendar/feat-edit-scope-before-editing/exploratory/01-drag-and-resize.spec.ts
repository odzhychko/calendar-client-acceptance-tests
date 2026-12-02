import { icalDate, longDate, thisWeek } from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { expect, test } from "../../fixtures.ts";
import { editModeLabels } from "../../pages/EventPopover.ts";

// Exploratory session. Charter: the PR does not mention changing occurrences
// in the grid (drag & drop, resize). Which scope do they use, and how do the
// changed occurrences behave in the new edit modes afterwards?
//
// Found: drag & drop and resize change just that occurrence, without asking;
// fine. A later rename in "entire series" leaves those occurrences with the
// old title (passing series changes on is a follow-up in the PR).

test.describe("01 Drag and resize in the grid", () => {
  test("Drag and resize occurrences of a recurring event, then rename the series", async ({
    caldav,
    calendar,
    story,
  }) => {
    // Every day from Monday to Friday this week
    const tuesday = thisWeek("tuesday");
    const wednesday = thisWeek("wednesday");
    const thursday = thisWeek("thursday");
    await caldav.putEvent(
      vevent({
        summary: "Team sync",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
      }),
    );

    await story.step(
      'Drag Wednesday\'s "Team sync" to Thursday 4:00 PM — it moves, without asking which occurrences to change',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        await calendar.dragEvent(
          calendar.event("Team sync", wednesday),
          thursday,
          "16:00",
        );
        await expect(calendar.event("Team sync", wednesday)).toHaveCount(0);
        await expect(calendar.event("Team sync", thursday)).toHaveCount(2);
      },
    );

    await story.step(
      'Drag the lower edge of Tuesday\'s "Team sync" to 4:00 PM — it ends at 4:00 PM, without asking',
      async () => {
        await calendar.resizeEvent(
          calendar.event("Team sync", tuesday),
          "16:00",
        );
        await expect(calendar.event("Team sync", tuesday)).toHaveAttribute(
          "aria-label",
          `Team sync, ${longDate(tuesday)} at 2:00 PM to 4:00 PM`,
        );
      },
    );

    const popover = await story.step(
      'Open Tuesday\'s "Team sync" and click "Edit" — like any changed occurrence, it offers "this occurrence" and "entire series" only',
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
      'Choose "Edit entire series", change the title to "Daily sync" and click "Update"',
      async () => {
        await popover.editModeOptions
          .filter({ hasText: editModeLabels.series })
          .click();
        await popover.title.fill("Daily sync");
        await popover.updateButton.click();
        await expect(popover.editMenuButton).toBeVisible();
      },
    );

    await story.step(
      'Close the popover — Monday, Thursday and Friday are "Daily sync"; the resized and the moved occurrence keep "Team sync"',
      async () => {
        await popover.close();
        await expect(calendar.event("Daily sync")).toHaveCount(3);
      },
    );

    const stored = await caldav.findEvents("Daily sync");
    expect(stored).toHaveLength(1);
    const { exceptions } = splitEvent(stored[0]);
    expect(exceptions).toHaveLength(2);
    const moved = exceptions.find((e) =>
      e.includes(`RECURRENCE-ID;TZID=Europe/Berlin:${icalDate(wednesday)}`),
    );
    expect(moved).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(thursday)}T160000`,
    );
    const resized = exceptions.find((e) =>
      e.includes(`RECURRENCE-ID;TZID=Europe/Berlin:${icalDate(tuesday)}`),
    );
    expect(resized).toContain(
      `DTEND;TZID=Europe/Berlin:${icalDate(tuesday)}T160000`,
    );
  });
});
