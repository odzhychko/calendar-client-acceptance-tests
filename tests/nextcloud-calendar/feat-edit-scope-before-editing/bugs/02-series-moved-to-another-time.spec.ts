import { test } from "../../fixtures.ts";

// Bug: moving a series to another time in "entire series" leaves what refers
// to its occurrences at the old time.
//
// iCalendar identifies an occurrence by its original start: a deleted
// occurrence by an EXDATE, a changed one by its RECURRENCE-ID, and the end of
// a series can be a point in time (UNTIL). calendar-js shifts all three when
// the start of a series is assigned (the startDate setter calls
// updateStartDateOfMasterItem); the PR description relies on it ("calendar-js
// moves existing exceptions with the series"). But the editor sets the fields
// of the start in place (changeStartDateMutation in
// src/store/calendarObjectInstance.js: startDate.hour = …), and in "entire
// series" it now edits the series' own VEVENT (beginEdit), so nothing is
// shifted:
// - a deleted occurrence comes back at the new time
// - a series that ends at the start of its last occurrence (UNTIL, as
//   Thunderbird and others write it) loses that occurrence when moved later
// - changed occurrences no longer match any occurrence, so saving asks to
//   remove them ("Remove modified occurrences?"): the first test here, and
//   the reason 03-03 failed.
//
// The PR introduced the last one: before, "Update entire series" (only offered
// from the first occurrence) assigned the start to the series
// (baseComponent.startDate = …), which shifted the changed occurrences. The
// deleted occurrence and the end were not new: that code then copied EXDATE
// and RRULE back from the opened occurrence, unshifted. Both reproduce
// with calendar-js alone. Assigning the start in changeStartDateMutation
// would fix all three.
//
// Fixed on the branch by ddf829b ("keep recurrence exceptions when moving the
// start of a series"): changeStartDateMutation now calls
// updateStartDateOfMasterItem itself after changing the start of a series.

test.describe("02 Series moved to another time", () => {
  test('Move a series with a changed occurrence to 3:00 PM in "entire series" — the changed occurrence stays, without asking', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: {
        thursday: { at: "16:00–17:00", title: "Team sync (moved)" },
      },
    });

    // Thursday's is "Team sync (moved)" at 4:00 PM
    await user.openWeek("monday");
    await user.sees("Team sync (moved)", "thursday", "16:00–17:00");
    const popover = await user.editEvent(
      "Team sync",
      "monday",
      "entire series",
    );
    await popover.setStartTime("15:00");

    // Click "Update" — it saves without asking to remove changed occurrences:
    // the popover closes as the occurrence it was opened on (Monday at 14:00)
    // moved; the question would keep it open
    await popover.update();
    await popover.doesNotAskToRemoveModifiedOccurrences();

    // "Team sync" is at 3:00 PM; Thursday's "Team sync (moved)" keeps 4:00 PM
    await user.seesWeek({
      "monday–friday": "Team sync 15:00–16:00",
      thursday: "Team sync (moved) 16:00–17:00",
    });

    // The changed occurrence still refers to Thursday's occurrence, now at 15:00
    await server.hasAsAdded(teamSync, {
      at: "15:00–16:00",
      changed: {
        "thursday 15:00": {
          title: "Team sync (moved)",
          on: "thursday",
          at: "16:00–17:00",
        },
      },
    });
  });

  test('Move a series with a deleted occurrence to 3:00 PM in "entire series" — the deleted occurrence stays deleted', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      deleted: ["wednesday"],
    });

    // Wednesday has no "Team sync"
    await user.openWeek("monday");
    await user.seesTimes("Team sync", 4);
    const popover = await user.editEvent(
      "Team sync",
      "monday",
      "entire series",
    );
    await popover.setStartTime("15:00");

    // Click "Update" — "Team sync" moves to 3:00 PM; Wednesday stays free
    await popover.update();
    await user.seesWeek({
      "monday–friday": "Team sync 15:00–16:00",
      wednesday: [],
    });

    await server.hasAsAdded(teamSync, {
      at: "15:00–16:00",
      deleted: ["wednesday 15:00"],
    });
  });

  test('Move a series that ends on Friday to 3:00 PM in "entire series" — it still ends on Friday', async ({
    server,
    user,
  }) => {
    // Every day from Monday to Friday this week, until the start of Friday's
    // occurrence, as Thunderbird and other clients write the end of a series
    const teamSync = await server.addEvent("Team sync", {
      on: "monday",
      at: "14:00–15:00",
      repeats: "daily",
      until: "friday 14:00",
    });

    // "Team sync" repeats until Friday
    await user.openWeek("monday");
    await user.seesTimes("Team sync", 5);
    const popover = await user.editEvent(
      "Team sync",
      "monday",
      "entire series",
    );
    await popover.setStartTime("15:00");

    // Click "Update" — "Team sync" moves to 3:00 PM, Friday included
    await popover.update();
    await user.seesWeek({ "monday–friday": "Team sync 15:00–16:00" });

    // The end moves along with the start
    await server.hasAsAdded(teamSync, {
      on: "monday",
      at: "15:00–16:00",
      repeats: "daily",
      times: undefined,
      until: "friday 15:00",
    });
  });
});
