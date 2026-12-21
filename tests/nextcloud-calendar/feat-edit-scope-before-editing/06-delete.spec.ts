import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("06 Delete", () => {
  test('06-01 Delete the first occurrence with "Delete this occurrence" — only that date disappears; the rest of the series remains', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Monday's "Team sync", the first occurrence
    await user.openWeek("monday");
    const popover = await user.openEvent("Team sync", "monday");

    // Click "Actions" → "Delete this occurrence" — Monday's disappears, Tuesday
    // to Friday remain
    await popover.delete("this occurrence");
    await popover.isClosed();
    await user.seesWeek({ "tuesday–friday": "Team sync 14:00–15:00" });

    await server.hasAsAdded(teamSync, { deleted: ["monday 14:00"] });
  });

  test('06-02 Delete an existing exception with "Delete entire series" — the whole series is deleted', async ({
    server,
    user,
  }) => {
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: {
        wednesday: { at: "16:00–17:00", title: "Team sync (moved)" },
      },
    });
    // An unrelated event, which must stay
    const lunch = await server.addEvent("Lunch", {
      on: "tuesday",
      at: "12:00–13:00",
    });

    // Open Wednesday's "Team sync (moved)" and click "Actions" — it offers
    // "Delete this occurrence" and "Delete entire series"
    await user.openWeek("wednesday");
    const popover = await user.openEvent("Team sync (moved)");
    await popover.openActions();
    await popover.offersDeletes(["this occurrence", "entire series"]);

    // Click "Delete entire series" — every "Team sync" disappears, "Lunch"
    // stays
    await popover.chooseDelete("entire series");
    await popover.isClosed();
    await user.seesWeek({ tuesday: "Lunch 12:00–13:00" });

    await server.hasNo("Team sync");
    await server.hasAsAdded(lunch);
  });

  test('06-03 Delete an existing exception with "Delete this occurrence" — only that occurrence is removed', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: {
        wednesday: { at: "16:00–17:00", title: "Team sync (moved)" },
      },
    });

    await user.openWeek("wednesday");
    const popover = await user.openEvent("Team sync (moved)");

    // Click "Actions" → "Delete this occurrence" — the exception disappears
    // from the grid
    await popover.delete("this occurrence");
    await popover.isClosed();
    await user.doesNotSee("Team sync (moved)");

    // Reload the week — Wednesday has no "Team sync" at its original time
    // either; the other days still do
    await user.openWeek("wednesday");
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      wednesday: [],
    });

    await server.hasAsAdded(teamSync, {
      changed: {},
      deleted: ["wednesday 14:00"],
    });
  });

  test('06-04 Delete a middle occurrence with "this occurrence", "this and future" and "entire series" — each removes exactly that scope', async ({
    server,
    user,
  }) => {
    // Three series: one per scope, each at its own time
    const review = await server.addEvent("Review", {
      daily: "monday–friday",
      at: "09:00–10:00",
    });
    const planning = await server.addEvent("Planning", {
      daily: "monday–friday",
      at: "12:00–13:00",
    });
    await server.addEvent("Retro", {
      daily: "monday–friday",
      at: "16:00–17:00",
    });

    // Open Wednesday's "Review", click "Actions" → "Delete this occurrence" —
    // only Wednesday's disappears
    await user.openWeek("wednesday");
    const reviewPopover = await user.openEvent("Review", "wednesday");
    await reviewPopover.delete("this occurrence");
    await reviewPopover.isClosed();
    await user.seesWeek({
      "monday–friday": [
        "Review 09:00–10:00",
        "Planning 12:00–13:00",
        "Retro 16:00–17:00",
      ],
      wednesday: ["Planning 12:00–13:00", "Retro 16:00–17:00"],
    });

    // Open Wednesday's "Planning", click "Actions" → "Delete this and future
    // occurrences" — Wednesday to Friday disappear
    const planningPopover = await user.openEvent("Planning", "wednesday");
    await planningPopover.delete("this and future");
    await planningPopover.isClosed();
    await user.seesWeek({
      "monday–tuesday": [
        "Review 09:00–10:00",
        "Planning 12:00–13:00",
        "Retro 16:00–17:00",
      ],
      wednesday: "Retro 16:00–17:00",
      "thursday–friday": ["Review 09:00–10:00", "Retro 16:00–17:00"],
    });

    // Open Wednesday's "Retro", click "Actions" → "Delete entire series" —
    // every "Retro" disappears
    const retroPopover = await user.openEvent("Retro", "wednesday");
    await retroPopover.delete("entire series");
    await retroPopover.isClosed();
    await user.seesWeek({
      "monday–tuesday": ["Review 09:00–10:00", "Planning 12:00–13:00"],
      "thursday–friday": "Review 09:00–10:00",
    });

    await server.hasAsAdded(review, { deleted: ["wednesday 09:00"] });

    // Ends just before Wednesday's occurrence (the client stores UNTIL as
    // Wednesday 11:59:59), as the grid shows
    await server.hasAsAdded(planning, {
      daily: "monday–tuesday",
      times: undefined,
    });

    await server.hasNo("Retro");
  });

  test('06-05 Choose "entire series", change the title without saving, then delete "this occurrence" — the occurrence is removed and the title change is not saved', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Wednesday's "Team sync", choose "Edit entire series" and change the
    // title to "Daily sync" without saving
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "entire series",
    );
    await popover.showsEditMode("entire series");
    await popover.setTitle("Daily sync");

    // Click "Actions" → "Delete this occurrence" — Wednesday's disappears
    // without asking to discard changes; the other days are still "Team sync"
    await popover.delete("this occurrence");
    await popover.isClosed();
    await popover.doesNotAskToDiscardChanges();
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      wednesday: [],
    });

    await server.hasNo("Daily sync");
    await server.hasAsAdded(teamSync, { deleted: ["wednesday 14:00"] });
  });
});
