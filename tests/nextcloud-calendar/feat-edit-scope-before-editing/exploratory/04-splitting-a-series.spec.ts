import { thisWeek } from "../../../support/dates.ts";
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
    app,
  }) => {
    // Every day from Monday to Friday this week; Thursday's occurrence is
    // moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    const thursday = thisWeek("thursday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [
        {
          occurrence: thursday,
          from: "16:00",
          to: "17:00",
          summary: "Team sync (moved)",
        },
      ],
    });

    // Thursday's occurrence is at 4:00 PM as "Team sync (moved)"
    await app.openWeek(wednesday);
    await app.expectEvent("Team sync (moved)", thursday, {
      from: "16:00",
      to: "17:00",
    });
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("future");
    await popover.setTitle("Team sync (new)");

    // Click "Update" — the popover closes without a warning; Wednesday to
    // Friday are "Team sync (new)", Thursday at 2:00 PM: the move to 4:00 PM is
    // gone
    await popover.update();
    await popover.expectClosed();
    await popover.expectNotAskedToRemoveModifiedOccurrences();
    await app.expectEventCount("Team sync (new)", 3);
    await app.expectEventCount("Team sync", 2);

    await server.expectEvent("Team sync", {
      rrule: expect.stringMatching(/^FREQ=DAILY;UNTIL=\d{8}T\d{6}Z$/),
    });
    await server.expectEvent("Team sync (new)", {
      date: wednesday,
      from: "14:00",
      timeZone: "Europe/Berlin",
    });
  });

  test('"This and future" on an all-day series', async ({ server, app }) => {
    // All day, every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Office day",
      date: thisWeek("monday"),
      allDay: true,
      rrule: "FREQ=DAILY;COUNT=5",
    });

    // Open Wednesday's "Office day", choose "Edit this and future occurrences",
    // change the title to "Remote day" and click "Update" — Monday and Tuesday
    // stay "Office day"
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Office day", wednesday);
    await popover.edit("future");
    await popover.setTitle("Remote day");
    await popover.update();
    await popover.expectClosed();
    await app.expectEventCount("Remote day", 3);
    await app.expectEventCount("Office day", 2);

    // An all-day series ends on a date, without a time
    await server.expectEvent("Office day", {
      rrule: expect.stringMatching(/^FREQ=DAILY;UNTIL=\d{8}$/),
    });
    await server.expectEvent("Remote day", {
      date: wednesday,
      allDay: true,
    });
  });
});
