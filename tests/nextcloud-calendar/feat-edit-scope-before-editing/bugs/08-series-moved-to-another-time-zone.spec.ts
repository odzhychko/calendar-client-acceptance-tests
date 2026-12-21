import { knownBug, test } from "../../fixtures.ts";

// Bug: changing the time zone of a series in "entire series" leaves what
// refers to its occurrences at the old time, like bugs/02 did for a new time.
//
// The time zone picker keeps the wall-clock time and changes the time zone
// (changeStartTimezoneMutation in src/store/calendarObjectInstance.js:
// startDate.replaceTimezone), so 14:00 Berlin becomes 14:00 London, an hour
// later. In "entire series" the PR edits the series' own VEVENT, and nothing
// moves its changed occurrences (RECURRENCE-ID) and deleted occurrences
// (EXDATE) along. 028bc03 ("keep recurrence exceptions when moving the start
// of a series") fixed that for a new time by calling
// updateStartDateOfMasterItem in changeStartDateMutation, not here:
// - changed occurrences no longer match any occurrence, so saving asks to
//   remove them ("1 modified occurrence no longer matches the new
//   recurrence", although the recurrence did not change)
// - a deleted occurrence comes back at the new time
//
// The changed occurrence is new in the PR: before, "Update entire series"
// (only offered from the first occurrence) assigned the start to the series
// (baseComponent.startDate = …), which moved changed occurrences along. The
// deleted occurrence is not new: that code then copied EXDATE back from the
// opened occurrence, unmoved (see bugs/02).

test.describe("08 Series moved to another time zone", () => {
  test(
    'Change the time zone of a series with a changed occurrence to London in "entire series" — the changed occurrence stays, without asking',
    knownBug(
      "branch",
      "Changing the time zone of a series does not move its changed occurrences along, so saving asks to remove them",
    ),
    async ({ server, user }) => {
      // At 14:00 Berlin time
      const teamSync = await server.addEvent("Team sync", {
        daily: "monday–friday",
        at: "14:00–15:00",
        changed: {
          thursday: { at: "16:00–17:00", title: "Team sync (moved)" },
        },
      });

      // Open Wednesday's "Team sync", choose "Edit entire series" and change
      // the time zone to London — the time stays 2:00 PM
      await user.openWeek("wednesday");
      const popover = await user.editEvent(
        "Team sync",
        "wednesday",
        "entire series",
      );
      await popover.setTimeZone("London");
      await popover.showsStartTime("14:00");

      // Click "Update" — it saves without asking to remove changed occurrences,
      // and the popover closes; the question would keep it open
      await popover.clickUpdate();
      await popover.isClosed();
      await popover.doesNotAskToRemoveModifiedOccurrences();

      // "Team sync" is at 3:00 PM Berlin time (2:00 PM in London); Thursday's
      // "Team sync (moved)" keeps 4:00 PM
      await user.seesWeek({
        "monday–friday": "Team sync 15:00–16:00",
        thursday: "Team sync (moved) 16:00–17:00",
      });

      // 14:00 London is 15:00 Berlin
      await server.hasAsAdded(teamSync, {
        at: "15:00–16:00",
        timeZone: "Europe/London",
        changed: {
          thursday: {
            title: "Team sync (moved)",
            on: "thursday",
            at: "16:00–17:00",
          },
        },
      });
    },
  );

  test(
    'Change the time zone of a series with a deleted occurrence to London in "entire series" — the deleted occurrence stays deleted',
    knownBug(
      "base",
      "Changing the time zone of a series keeps its deleted occurrences (EXDATE) at the old time, so they come back",
    ),
    async ({ server, user }) => {
      // At 14:00 Berlin time
      const teamSync = await server.addEvent("Team sync", {
        daily: "monday–friday",
        at: "14:00–15:00",
        deleted: ["tuesday"],
      });

      await user.openWeek("wednesday");
      await user.doesNotSee("Team sync", "tuesday");
      const popover = await user.editEvent(
        "Team sync",
        "wednesday",
        "entire series",
      );
      await popover.setTimeZone("London");

      // Click "Update" — the popover closes; "Team sync" is at 3:00 PM Berlin
      // time on four days; Tuesday stays free
      await popover.update();
      await user.seesWeek({
        "monday–friday": "Team sync 15:00–16:00",
        tuesday: [],
      });

      // The deleted occurrence moved along: 14:00 London is 15:00 Berlin
      await server.hasAsAdded(teamSync, {
        at: "15:00–16:00",
        timeZone: "Europe/London",
        deleted: ["tuesday 15:00"],
      });
    },
  );
});
