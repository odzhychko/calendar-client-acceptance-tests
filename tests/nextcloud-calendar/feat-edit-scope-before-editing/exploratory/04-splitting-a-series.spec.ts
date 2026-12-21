import { expect, test } from "../../fixtures.ts";

// Exploratory session. Charter: "this and future" splits the series. What
// happens to a changed occurrence after the split, and to all-day series?
//
// Found:
// - A changed occurrence after the split is dropped, without a warning. The
//   PR leaves keeping exceptions after a split for a follow-up, but "entire
//   series" asks before dropping exceptions ("Remove modified occurrences?"),
//   "this and future" does not.
// - All-day series split correctly, ending on a date (UNTIL without a time).

test.describe("04 Splitting a series", () => {
  test('"This and future" on a series with a changed occurrence after the split', async ({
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

    await user.openWeek("wednesday");
    await user.sees("Team sync (moved)", "thursday", "16:00–17:00");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this and future",
    );
    await popover.setTitle("Team sync (new)");

    // Click "Update" — the popover closes without a warning; Wednesday to
    // Friday are "Team sync (new)", Thursday at 2:00 PM: the move to 4:00 PM is
    // gone
    await popover.update();
    await popover.doesNotAskToRemoveModifiedOccurrences();
    await user.seesWeek({
      "monday–tuesday": "Team sync 14:00–15:00",
      "wednesday–friday": "Team sync (new) 14:00–15:00",
    });

    // The series now ends before Wednesday, on a date and time
    await server.hasAsAdded(teamSync, {
      daily: "monday–tuesday",
      rrule: expect.stringMatching(/^FREQ=DAILY;UNTIL=\d{8}T\d{6}Z$/),
      changed: {},
    });
    await server.has("Team sync (new)", {
      on: "wednesday",
      at: "14:00",
      timeZone: "Europe/Berlin",
    });
  });

  test('"This and future" on an all-day series', async ({ server, user }) => {
    const officeDay = await server.addEvent("Office day", {
      daily: "monday–friday",
      at: "all day",
    });

    // Open Wednesday's "Office day", choose "Edit this and future occurrences",
    // change the title to "Remote day" and click "Update" — Monday and Tuesday
    // stay "Office day"
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Office day",
      "wednesday",
      "this and future",
    );
    await popover.setTitle("Remote day");
    await popover.update();
    await user.seesWeek({
      "monday–tuesday": "Office day all day",
      "wednesday–friday": "Remote day all day",
    });

    // An all-day series ends on a date, without a time
    await server.hasAsAdded(officeDay, {
      daily: "monday–tuesday",
      rrule: expect.stringMatching(/^FREQ=DAILY;UNTIL=\d{8}$/),
    });
    await server.has("Remote day", {
      on: "wednesday",
      at: "all day",
    });
  });
});
