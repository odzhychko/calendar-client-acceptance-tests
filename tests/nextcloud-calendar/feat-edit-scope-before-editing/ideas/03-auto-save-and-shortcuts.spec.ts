import { test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("03 Auto-save and shortcuts", () => {
  test('"Cancel" in "Discard changes?" — the popover keeps editing, with the changes', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Open Wednesday's "Team sync", choose "Edit this occurrence", change the
    // title to "Team sync (remote)" and click outside the popover — "Discard
    // changes?" appears
    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this occurrence",
    );
    await popover.setTitle("Team sync (remote)");
    await popover.clickOutside();
    await popover.asksToDiscardChanges();

    // Click "Cancel" — the popover is still editing, with the new title
    await popover.keepEditing();
    await popover.doesNotAskToDiscardChanges();
    await popover.showsTitle("Team sync (remote)");
    await popover.hasUpdateButton();

    // Click "Update" — the popover closes; Wednesday shows "Team sync (remote)"
    await popover.update();
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      wednesday: "Team sync (remote) 14:00–15:00",
    });

    await server.hasAsAdded(teamSync, {
      changed: {
        "wednesday 14:00": { title: "Team sync (remote)" },
      },
    });
  });

  // Leaving the editor with Back does not save: the checklist's items that
  // expected it were dropped from the PR
  test("In the full editor, edit an occurrence, then press the browser's Back button — the editor closes and nothing is saved", async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });
    // Calendar settings → "Simple event editor" off
    await user.turnOffSimpleEditor();

    await user.openWeek("wednesday");
    const editor = await user.openEventInFullEditor("Team sync", "wednesday");
    await editor.edit("this occurrence");
    await editor.setTitle("Team sync (remote)");

    // Press the browser's Back button — the editor closes; Wednesday still
    // shows "Team sync"
    await user.back();
    await editor.isClosed();
    await user.seesWeek({ "monday–friday": "Team sync 14:00–15:00" });

    await server.hasNo("Team sync (remote)");
    await server.hasAsAdded(teamSync);
  });

  // https://github.com/nextcloud/calendar/issues/8667: after "Update this and
  // all future" in the popover, closing it asked "Discard changes?" although
  // everything was saved
  test('"This and future": change the title and click "Update" — the popover closes without asking "Discard changes?"', async ({
    server,
    user,
  }) => {
    await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this and future",
    );
    await popover.setTitle("Team sync (new format)");

    // Click "Update" — the popover closes without asking "Discard changes?";
    // Wednesday to Friday show "Team sync (new format)"
    await popover.update();
    await popover.doesNotAskToDiscardChanges();
    await user.seesWeek({
      "monday–tuesday": "Team sync 14:00–15:00",
      "wednesday–friday": "Team sync (new format) 14:00–15:00",
    });

    // Split: the new series starts on Wednesday
    await server.has("Team sync (new format)", {
      on: "wednesday",
      at: "14:00",
      timeZone: "Europe/Berlin",
    });
  });

  test('"This occurrence": change the title and click "Update" — the popover closes without asking "Discard changes?"', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "this occurrence",
    );
    await popover.setTitle("Team sync (Wednesday)");

    // Click "Update" — the popover closes without asking "Discard changes?";
    // Wednesday shows "Team sync (Wednesday)"
    await popover.update();
    await popover.doesNotAskToDiscardChanges();
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      wednesday: "Team sync (Wednesday) 14:00–15:00",
    });

    await server.hasAsAdded(teamSync, {
      changed: { wednesday: { title: "Team sync (Wednesday)" } },
    });
  });

  test('"Entire series": change the title and click "Update" — the popover closes without asking "Discard changes?"', async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    await user.openWeek("wednesday");
    const popover = await user.editEvent(
      "Team sync",
      "wednesday",
      "entire series",
    );
    await popover.setTitle("Daily sync");

    // Click "Update" — the popover closes without asking "Discard changes?";
    // every day is "Daily sync"
    await popover.update();
    await popover.doesNotAskToDiscardChanges();
    await user.seesWeek({ "monday–friday": "Daily sync 14:00–15:00" });

    await server.hasAsAdded(teamSync, { title: "Daily sync" });
  });
});
