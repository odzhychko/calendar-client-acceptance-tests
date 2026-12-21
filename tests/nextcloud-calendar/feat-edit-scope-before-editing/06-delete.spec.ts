import { thisWeek } from "../../support/dates.ts";
import { expect, test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("06 Delete", () => {
  test('06-01 Delete the first occurrence with "Delete this occurrence" — only that date disappears; the rest of the series remains', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const monday = thisWeek("monday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    // Open Monday's "Team sync", the first occurrence
    await app.openWeek(monday);
    const popover = await app.openEvent("Team sync", monday);

    // Click "Actions" → "Delete this occurrence" — Monday's disappears, Tuesday
    // to Friday remain
    await popover.delete("occurrence");
    await popover.expectClosed();
    await app.expectNoEvent("Team sync", monday);
    await app.expectEventCount("Team sync", 4);

    await server.expectEvent("Team sync", {
      date: monday,
      from: "14:00",
      timeZone: "Europe/Berlin",
      rrule: "FREQ=DAILY;COUNT=5",
      deletedOccurrences: [{ date: monday, time: "14:00" }],
    });
  });

  test('06-02 Delete an existing exception with "Delete entire series" — the whole series is deleted', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week; Wednesday's occurrence is
    // moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [
        {
          occurrence: wednesday,
          from: "16:00",
          to: "17:00",
          summary: "Team sync (moved)",
        },
      ],
    });
    // An unrelated event, which must stay
    await server.addEvent({
      summary: "Lunch",
      date: thisWeek("tuesday"),
      from: "12:00",
      to: "13:00",
    });

    // Open Wednesday's "Team sync (moved)" and click "Actions" — it offers
    // "Delete this occurrence" and "Delete entire series"
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync (moved)");
    await popover.openActions();
    await popover.expectDeleteChoices(["occurrence", "series"]);

    // Click "Delete entire series" — every "Team sync" disappears, "Lunch"
    // stays
    await popover.chooseDelete("series");
    await popover.expectClosed();
    await app.expectNoEvent("Team sync (moved)");
    await app.expectNoEvent("Team sync");
    await app.expectEvent("Lunch");

    await server.expectNoEvent("Team sync");
    await server.expectEvent("Lunch", {});
  });

  test('06-03 Delete an existing exception with "Delete this occurrence" — only that occurrence is removed', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week; Wednesday's occurrence is
    // moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [
        {
          occurrence: wednesday,
          from: "16:00",
          to: "17:00",
          summary: "Team sync (moved)",
        },
      ],
    });

    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync (moved)");

    // Click "Actions" → "Delete this occurrence" — the exception disappears
    // from the grid
    await popover.delete("occurrence");
    await popover.expectClosed();
    await app.expectNoEvent("Team sync (moved)");

    // Reload the week — Wednesday has no "Team sync" at its original time
    // either; the other days still do
    await app.openWeek(wednesday);
    await app.expectEventCount("Team sync", 4);
    await app.expectNoEvent("Team sync", wednesday);
    await app.expectNoEvent("Team sync (moved)");

    await server.expectEvent("Team sync", {
      exceptions: [],
      rrule: "FREQ=DAILY;COUNT=5",
      deletedOccurrences: [{ date: wednesday, time: "14:00" }],
    });
  });

  test('06-04 Delete a middle occurrence with "this occurrence", "this and future" and "entire series" — each removes exactly that scope', async ({
    server,
    app,
  }) => {
    // Three series, every day from Monday to Friday this week: one per scope,
    // each at its own time
    const wednesday = thisWeek("wednesday");
    for (const [summary, from, to] of [
      ["Review", "09:00", "10:00"],
      ["Planning", "12:00", "13:00"],
      ["Retro", "16:00", "17:00"],
    ] as const) {
      await server.addEvent({
        summary,
        date: thisWeek("monday"),
        from,
        to,
        rrule: "FREQ=DAILY;COUNT=5",
      });
    }

    // Open Wednesday's "Review", click "Actions" → "Delete this occurrence" —
    // only Wednesday's disappears
    await app.openWeek(wednesday);
    const review = await app.openEvent("Review", wednesday);
    await review.delete("occurrence");
    await review.expectClosed();
    await app.expectNoEvent("Review", wednesday);
    await app.expectEventCount("Review", 4);

    // Open Wednesday's "Planning", click "Actions" → "Delete this and future
    // occurrences" — Wednesday to Friday disappear
    const planning = await app.openEvent("Planning", wednesday);
    await planning.delete("future");
    await planning.expectClosed();
    await app.expectEventCount("Planning", 2);

    // Open Wednesday's "Retro", click "Actions" → "Delete entire series" —
    // every "Retro" disappears
    const retro = await app.openEvent("Retro", wednesday);
    await retro.delete("series");
    await retro.expectClosed();
    await app.expectNoEvent("Retro");

    await server.expectEvent("Review", {
      rrule: "FREQ=DAILY;COUNT=5",
      deletedOccurrences: [{ date: wednesday, time: "09:00" }],
    });

    // Ends before Wednesday, as the grid shows
    await server.expectEvent("Planning", {
      rrule: expect.stringMatching(/^FREQ=DAILY;UNTIL=\d{8}T\d{6}Z$/),
    });

    await server.expectNoEvent("Retro");
  });

  test('06-05 Choose "entire series", change the title without saving, then delete "this occurrence" — the occurrence is removed and the title change is not saved', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    // Open Wednesday's "Team sync", choose "Edit entire series" and change the
    // title to "Daily sync" without saving
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("series");
    await popover.expectEditMode("series");
    await popover.setTitle("Daily sync");

    // Click "Actions" → "Delete this occurrence" — Wednesday's disappears
    // without asking to discard changes; the other days are still "Team sync"
    await popover.delete("occurrence");
    await popover.expectClosed();
    await popover.expectNotAskedToDiscardChanges();
    await app.expectNoEvent("Team sync", wednesday);
    await app.expectEventCount("Team sync", 4);
    await app.expectNoEvent("Daily sync");

    await server.expectNoEvent("Daily sync");
    await server.expectEvent("Team sync", {
      rrule: "FREQ=DAILY;COUNT=5",
      deletedOccurrences: [{ date: wednesday, time: "14:00" }],
    });
  });
});
