import { thisWeek } from "../../../support/dates.ts";
import { expect, test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("02 Delete", () => {
  test('"Delete this and future" from Wednesday when Thursday\'s occurrence was changed — the changed occurrence goes too', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week; Thursday's occurrence was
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

    // Thursday's is "Team sync (moved)" at 4:00 PM
    await app.openWeek(wednesday);
    await app.expectEvent("Team sync (moved)", thursday, {
      from: "16:00",
      to: "17:00",
    });
    const popover = await app.openEvent("Team sync", wednesday);

    // Click "Actions" → "Delete this and future occurrences" — Wednesday to
    // Friday disappear, "Team sync (moved)" included
    await popover.delete("future");
    await popover.expectClosed();
    await app.expectEventCount("Team sync", 2);
    await app.expectNoEvent("Team sync (moved)");

    await server.expectEvent("Team sync", {
      rrule: expect.stringMatching(/^FREQ=DAILY;UNTIL=\d{8}T\d{6}Z$/),
      exceptions: [],
    });
  });

  test('Click "Actions" on the first occurrence — it offers "Delete this occurrence" and "Delete entire series" only', async ({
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

    // Open Monday's "Team sync", the first occurrence, and click "Actions" — no
    // "Delete this and future occurrences"
    await app.openWeek(monday);
    const popover = await app.openEvent("Team sync", monday);
    await popover.openActions();
    await popover.expectDeleteChoices(["occurrence", "series"]);
  });

  // https://github.com/nextcloud/calendar/issues/8991: "Delete this
  // occurrence" was missing on the first occurrence, and again on the next one
  // once the first was deleted
  test('With Monday deleted, delete Tuesday, now the first occurrence, with "Delete this occurrence" — only Tuesday disappears', async ({
    server,
    app,
  }) => {
    // Every day from Monday to Friday this week; Monday's occurrence was
    // deleted, e.g. by another client
    const monday = thisWeek("monday");
    const tuesday = thisWeek("tuesday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      deletedOccurrences: [monday],
    });

    // Open Tuesday's "Team sync", now the first occurrence, and click "Actions"
    // — it offers "Delete this occurrence"
    await app.openWeek(tuesday);
    await app.expectEventCount("Team sync", 4);
    const popover = await app.openEvent("Team sync", tuesday);
    await popover.openActions();
    await popover.expectDeleteChoice("occurrence");

    // Click "Delete this occurrence" — only Tuesday disappears; Wednesday to
    // Friday remain
    await popover.chooseDelete("occurrence");
    await popover.expectClosed();
    await app.expectNoEvent("Team sync", tuesday);
    await app.expectEventCount("Team sync", 3);

    // The series is unchanged, with Monday and Tuesday deleted
    await server.expectEvent("Team sync", {
      date: monday,
      from: "14:00",
      timeZone: "Europe/Berlin",
      rrule: "FREQ=DAILY;COUNT=5",
      deletedOccurrences: expect.arrayContaining([
        { date: monday, time: "14:00" },
        { date: tuesday, time: "14:00" },
      ]),
    });
  });

  test('Delete the last remaining occurrence with "Delete this occurrence" — the event is deleted', async ({
    server,
    app,
  }) => {
    // Monday and Tuesday this week; Monday's occurrence was deleted
    const monday = thisWeek("monday");
    const tuesday = thisWeek("tuesday");
    await server.addEvent({
      summary: "Team sync",
      date: monday,
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=2",
      deletedOccurrences: [monday],
    });

    // Open Tuesday's "Team sync", the only one left
    await app.openWeek(tuesday);
    await app.expectEventCount("Team sync", 1);
    const popover = await app.openEvent("Team sync", tuesday);

    // Click "Actions" → "Delete this occurrence" — it disappears
    await popover.delete("occurrence");
    await popover.expectClosed();
    await app.expectNoEvent("Team sync");

    // No event without occurrences left behind
    await server.expectNoEvent("Team sync");
  });

  test('Choose "this and future", change the title without saving, then delete "this occurrence" — only that occurrence is removed; the series is not split', async ({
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

    // Open Wednesday's "Team sync", choose "Edit this and future occurrences"
    // and change the title to "Team sync (new)" without saving
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Team sync", wednesday);
    await popover.edit("future");
    await popover.setTitle("Team sync (new)");

    // Click "Actions" → "Delete this occurrence" — Wednesday's disappears
    // without asking; the other days are still "Team sync"
    await popover.delete("occurrence");
    await popover.expectClosed();
    await popover.expectNotAskedToDiscardChanges();
    await app.expectNoEvent("Team sync", wednesday);
    await app.expectEventCount("Team sync", 4);
    await app.expectNoEvent("Team sync (new)");

    await server.expectNoEvent("Team sync (new)");
    await server.expectEvent("Team sync", {
      rrule: "FREQ=DAILY;COUNT=5",
      deletedOccurrences: expect.arrayContaining([
        { date: wednesday, time: "14:00" },
      ]),
    });
  });
});
