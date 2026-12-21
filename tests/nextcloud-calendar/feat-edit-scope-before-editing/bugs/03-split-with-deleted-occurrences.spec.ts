import { thisWeek } from "../../../support/dates.ts";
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
    async ({ server, app }) => {
      // Every day from Monday to Friday this week; Thursday's occurrence was
      // deleted
      const wednesday = thisWeek("wednesday");
      const thursday = thisWeek("thursday");
      await server.addEvent({
        summary: "Team sync",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
        deletedOccurrences: [thursday],
      });

      // Thursday has no "Team sync"
      await app.openWeek(wednesday);
      await app.expectEventCount("Team sync", 4);
      const popover = await app.openEvent("Team sync", wednesday);
      await popover.edit("future");
      await popover.setTitle("Team sync (new)");

      // Click "Update" — Wednesday and Friday are "Team sync (new)"; Thursday
      // stays free
      await popover.update();
      await app.expectEvent("Team sync (new)", wednesday);
      await app.expectNoEvent("Team sync (new)", thursday);
      await app.expectEventCount("Team sync (new)", 2);

      await server.expectEvent("Team sync (new)", {
        deletedOccurrences: expect.arrayContaining([
          { date: thursday, time: "14:00" },
        ]),
      });
    },
  );

  test(
    '"This and future" from Wednesday when Monday was deleted — the new series still ends on Friday',
    knownBug(
      "base",
      "Splitting a series with a count leaves out deleted occurrences when counting, so the new series gets one more",
    ),
    async ({ server, app }) => {
      // Five days from Monday to Friday this week; Monday's occurrence was
      // deleted
      const monday = thisWeek("monday");
      const wednesday = thisWeek("wednesday");
      await server.addEvent({
        summary: "Team sync",
        date: monday,
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
        deletedOccurrences: [monday],
      });

      // Monday has no "Team sync"
      await app.openWeek(wednesday);
      await app.expectEventCount("Team sync", 4);
      const popover = await app.openEvent("Team sync", wednesday);
      await popover.edit("future");
      await popover.setTitle("Team sync (new)");

      // Click "Update" — Wednesday to Friday are "Team sync (new)"; Saturday
      // stays free
      await popover.update();
      await app.expectEvent("Team sync (new)", wednesday);
      await app.expectNoEvent("Team sync (new)", thisWeek("saturday"));
      await app.expectEventCount("Team sync (new)", 3);
      await app.expectEventCount("Team sync", 1);

      // Three occurrences: Wednesday, Thursday and Friday
      await server.expectEvent("Team sync (new)", {
        rrule: "FREQ=DAILY;COUNT=3",
      });
    },
  );
});
