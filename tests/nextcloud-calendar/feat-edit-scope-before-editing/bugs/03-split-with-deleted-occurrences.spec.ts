import { icalDate, thisWeek } from "../../../support/dates.ts";
import { vevent } from "../../../support/ical.ts";
import { knownBug } from "../../../support/known-bug.ts";
import { expect, test } from "../../fixtures.ts";

// Bug: "this and future" gets deleted occurrences wrong.
//
// The split is calendar-js' createRecurrenceException(true), called from
// saveCalendarObjectInstance in src/store/calendarObjectInstance.js:
// - The new series is a copy of the opened occurrence without any EXDATE, so
//   an occurrence deleted after the split point comes back.
// - forkItem shortens the copied COUNT by the occurrences before the split
//   point, counted with countAllOccurrencesBetween, which skips deleted
//   occurrences. COUNT counts them, though (RFC 5545: EXDATE removes
//   occurrences from the set COUNT generated). So with an occurrence deleted
//   before the split point, the new series gets one occurrence too many.
// Not new in the PR: "Update this and future occurrences" split the same way.
// The PR leaves keeping changed occurrences after a split for a follow-up;
// deleted ones are not mentioned.

test.describe("03 Split with deleted occurrences", () => {
  test(
    '"This and future" from Wednesday when Thursday was deleted — Thursday stays deleted',
    knownBug(
      "base",
      "Splitting a series drops its deleted occurrences from the new series, so they come back",
    ),
    async ({ caldav, calendar, story }) => {
      // Every day from Monday to Friday this week; Thursday's occurrence was
      // deleted
      const wednesday = thisWeek("wednesday");
      const thursday = thisWeek("thursday");
      await caldav.putEvent(
        vevent({
          summary: "Team sync",
          date: thisWeek("monday"),
          from: "14:00",
          to: "15:00",
          rrule: "FREQ=DAILY;COUNT=5",
          deletedOccurrences: [thursday],
        }),
      );

      const popover = await story.step(
        'Open Wednesday\'s "Team sync" — Thursday has none; choose "Edit this and future occurrences" and change the title to "Team sync (new)"',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          await expect(calendar.event("Team sync")).toHaveCount(4);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("future");
          await popover.title.fill("Team sync (new)");
          return popover;
        },
      );

      await story.step(
        'Click "Update" — Wednesday and Friday are "Team sync (new)"; Thursday stays free',
        async () => {
          await popover.updateButton.click();
          await expect(
            calendar.event("Team sync (new)", wednesday),
          ).toBeVisible();
          await expect(calendar.event("Team sync (new)", thursday)).toHaveCount(
            0,
          );
          await expect(calendar.event("Team sync (new)")).toHaveCount(2);
        },
      );

      const split = await caldav.findEvents("Team sync (new)");
      expect(split).toHaveLength(1);
      expect(split[0]).toContain(
        `EXDATE;TZID=Europe/Berlin:${icalDate(thursday)}T140000`,
      );
    },
  );

  test(
    '"This and future" from Wednesday when Monday was deleted — the new series still ends on Friday',
    knownBug(
      "base",
      "Splitting a series with a count leaves out deleted occurrences when counting, so the new series gets one more",
    ),
    async ({ caldav, calendar, story }) => {
      // Five days from Monday to Friday this week; Monday's occurrence was
      // deleted
      const monday = thisWeek("monday");
      const wednesday = thisWeek("wednesday");
      await caldav.putEvent(
        vevent({
          summary: "Team sync",
          date: monday,
          from: "14:00",
          to: "15:00",
          rrule: "FREQ=DAILY;COUNT=5",
          deletedOccurrences: [monday],
        }),
      );

      const popover = await story.step(
        'Open Wednesday\'s "Team sync" — Monday has none; choose "Edit this and future occurrences" and change the title to "Team sync (new)"',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          await expect(calendar.event("Team sync")).toHaveCount(4);
          const popover = await calendar.openEvent("Team sync", wednesday);
          await popover.startEditing("future");
          await popover.title.fill("Team sync (new)");
          return popover;
        },
      );

      await story.step(
        'Click "Update" — Wednesday to Friday are "Team sync (new)"; Saturday stays free',
        async () => {
          await popover.updateButton.click();
          await expect(
            calendar.event("Team sync (new)", wednesday),
          ).toBeVisible();
          await expect(
            calendar.event("Team sync (new)", thisWeek("saturday")),
          ).toHaveCount(0);
          await expect(calendar.event("Team sync (new)")).toHaveCount(3);
          await expect(calendar.event("Team sync")).toHaveCount(1);
        },
      );

      // Three occurrences: Wednesday, Thursday and Friday
      const split = await caldav.findEvents("Team sync (new)");
      expect(split).toHaveLength(1);
      expect(split[0]).toContain("RRULE:FREQ=DAILY;COUNT=3");
    },
  );
});
