import {
  addDays,
  icalDate,
  mediumDate,
  thisWeek,
} from "../../../support/dates.ts";
import { vevent } from "../../../support/ical.ts";
import { expect, test } from "../../fixtures.ts";

// Exploratory session. Charter: "entire series" now saves date changes ("Dates
// refer to the first occurrence"). Move a series created in the UI to another
// weekday. Weekly, as the weekday matters.
//
// Found: the UI stores a weekly series as "FREQ=WEEKLY;BYDAY=WE". Moving its
// start to Thursday keeps BYDAY=WE: the start no longer fits the rule, so this
// week shows the event on neither day, and the following weeks on Wednesday
// (bugs/01). Not new in the PR, but the PR makes date changes in "entire
// series" a feature.

test.describe("03 Dates in entire series", () => {
  test("Create a weekly event, then move the series to another weekday", async ({
    caldav,
    calendar,
    story,
  }) => {
    const wednesday = thisWeek("wednesday");
    const thursday = addDays(wednesday, 1);
    // An unrelated event, to tell when the grid has loaded
    await caldav.putEvent(
      vevent({
        summary: "Lunch",
        date: thisWeek("tuesday"),
        from: "12:00",
        to: "13:00",
      }),
    );

    await story.step(
      'Click Wednesday 10:00 AM, enter the title "Planning", let it repeat every week and click "Save"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.clickTimeSlot(wednesday, "10:00");
        await popover.title.fill("Planning");
        await popover.repeatEvery("week");
        await expect(popover.recurrenceSummary).toContainText(
          "Weekly on Wednesday",
        );
        await popover.saveButton.click();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Planning")).toBeVisible();
      },
    );

    const popover = await story.step(
      'Open "Planning", choose "Edit entire series" and change the start date to Thursday — the repetition still says "Weekly on Wednesday"',
      async () => {
        const popover = await calendar.openEvent("Planning");
        await popover.startEditing("series");
        await popover.setStartDate(thursday);
        await expect(popover.startDate).toHaveValue(mediumDate(thursday));
        await expect(popover.recurrenceSummary).toContainText(
          "Weekly on Wednesday",
        );
        return popover;
      },
    );

    await story.step(
      'Click "Update" and reload the week — "Planning" is gone from this week: neither on Wednesday nor on Thursday',
      async () => {
        await popover.updateButton.click();
        await expect(popover.root).toBeHidden();
        await calendar.goto("timeGridWeek", wednesday);
        await expect(calendar.event("Lunch")).toBeVisible();
        // Expected on Thursday: see bugs/01
      },
    );

    await story.step(
      'Go to next week — "Planning" is back on Wednesday, not on Thursday',
      async () => {
        await calendar.goto("timeGridWeek", addDays(wednesday, 7));
        // Expected on Thursday: see bugs/01
        await expect(calendar.event("Planning")).toBeVisible();
      },
    );

    const stored = await caldav.findEvents("Planning");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(thursday)}T100000`,
    );
  });
});
