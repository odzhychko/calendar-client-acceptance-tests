import { knownBug, test } from "../../fixtures.ts";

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
    async ({ server, user }) => {
      await server.addEvent("Team sync", {
        daily: "monday–friday",
        at: "14:00–15:00",
        deleted: ["thursday"],
      });

      // Thursday has no "Team sync"
      await user.openWeek("wednesday");
      await user.seesTimes("Team sync", 4);
      const popover = await user.editEvent(
        "Team sync",
        "wednesday",
        "this and future",
      );
      await popover.setTitle("Team sync (new)");

      // Click "Update" — Wednesday and Friday are "Team sync (new)"; Thursday
      // stays free
      await popover.update();
      await user.seesWeek({
        "monday–tuesday": "Team sync 14:00–15:00",
        wednesday: "Team sync (new) 14:00–15:00",
        friday: "Team sync (new) 14:00–15:00",
      });

      await server.has("Team sync (new)", {
        deleted: ["thursday 14:00"],
      });
    },
  );

  test(
    '"This and future" from Wednesday when Monday was deleted — the new series still ends on Friday',
    knownBug(
      "base",
      "Splitting a series with a count leaves out deleted occurrences when counting, so the new series gets one more",
    ),
    async ({ server, user }) => {
      await server.addEvent("Team sync", {
        daily: "monday–friday",
        at: "14:00–15:00",
        deleted: ["monday"],
      });

      // Monday has no "Team sync"
      await user.openWeek("wednesday");
      await user.seesTimes("Team sync", 4);
      const popover = await user.editEvent(
        "Team sync",
        "wednesday",
        "this and future",
      );
      await popover.setTitle("Team sync (new)");

      // Click "Update" — Wednesday to Friday are "Team sync (new)"; Saturday
      // stays free
      await popover.update();
      await user.seesWeek({
        tuesday: "Team sync 14:00–15:00",
        "wednesday–friday": "Team sync (new) 14:00–15:00",
      });

      // Three occurrences: Wednesday, Thursday and Friday
      await server.has("Team sync (new)", { daily: "wednesday–friday" });
    },
  );
});
