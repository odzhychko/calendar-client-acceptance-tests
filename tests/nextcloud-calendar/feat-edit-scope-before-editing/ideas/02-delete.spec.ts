import { test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("02 Delete", () => {
  test('"Delete this and future" from Wednesday when Thursday\'s occurrence was changed — the changed occurrence goes too', async ({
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
    await user.openWeek("wednesday");
    await user.sees("Team sync (moved)", "thursday", "16:00–17:00");
    const popover = await user.openEvent("Team sync", "wednesday");

    // Click "Actions" → "Delete this and future occurrences" — Wednesday to
    // Friday disappear, "Team sync (moved)" included
    await popover.delete("this and future");
    await popover.isClosed();
    await user.seesWeek({ "monday–tuesday": "Team sync 14:00–15:00" });

    // The series now ends before Wednesday
    await server.hasAsAdded(teamSync, {
      daily: "monday–tuesday",
      times: undefined,
      changed: {},
    });
  });

  test('Click "Actions" on the first occurrence — it offers "Delete this occurrence" and "Delete entire series" only', async ({
    server,
    user,
  }) => {
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Monday's "Team sync", the first occurrence, and click "Actions" — no
    // "Delete this and future occurrences"
    await user.openWeek("monday");
    const popover = await user.openEvent("Team sync", "monday");
    await popover.openActions();
    await popover.offersDeletes(["this occurrence", "entire series"]);
  });

  // https://github.com/nextcloud/calendar/issues/8991: "Delete this
  // occurrence" was missing on the first occurrence, and again on the next one
  // once the first was deleted
  test('With Monday deleted, delete Tuesday, now the first occurrence, with "Delete this occurrence" — only Tuesday disappears', async ({
    server,
    user,
  }) => {
    // Monday's occurrence was deleted, e.g. by another client
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      deleted: ["monday"],
    });

    // Open Tuesday's "Team sync", now the first occurrence, and click "Actions"
    // — it offers "Delete this occurrence"
    await user.openWeek("tuesday");
    await user.seesTimes("Team sync", 4);
    const popover = await user.openEvent("Team sync", "tuesday");
    await popover.openActions();
    await popover.offersDelete("this occurrence");

    // Click "Delete this occurrence" — only Tuesday disappears; Wednesday to
    // Friday remain
    await popover.chooseDelete("this occurrence");
    await popover.isClosed();
    await user.seesWeek({ "wednesday–friday": "Team sync 14:00–15:00" });

    // The series is unchanged, with Monday and Tuesday deleted
    await server.hasAsAdded(teamSync, { deleted: ["monday", "tuesday"] });
  });

  test('Delete the last remaining occurrence with "Delete this occurrence" — the event is deleted', async ({
    server,
    user,
  }) => {
    await server.addEvent("Team sync", {
      daily: "monday–tuesday",
      at: "14:00–15:00",
      deleted: ["monday"],
    });

    // Open Tuesday's "Team sync", the only one left
    await user.openWeek("tuesday");
    await user.seesTimes("Team sync", 1);
    const popover = await user.openEvent("Team sync", "tuesday");

    // Click "Actions" → "Delete this occurrence" — it disappears
    await popover.delete("this occurrence");
    await popover.isClosed();
    await user.doesNotSee("Team sync");

    // No event without occurrences left behind
    await server.hasNo("Team sync");
  });

  test('Choose "this and future", change the title without saving, then delete "this occurrence" — only that occurrence is removed; the series is not split', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Wednesday's "Team sync", choose "Edit this and future occurrences"
    // and change the title to "Team sync (new)" without saving
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this and future",
    );
    await popover.setTitle("Team sync (new)");

    // Click "Actions" → "Delete this occurrence" — Wednesday's disappears
    // without asking; the other days are still "Team sync"
    await popover.delete("this occurrence");
    await popover.isClosed();
    await popover.doesNotAskToDiscardChanges();
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      wednesday: [],
    });

    await server.hasNo("Team sync (new)");
    await server.hasAsAdded(teamSync, { deleted: ["wednesday"] });
  });
});
