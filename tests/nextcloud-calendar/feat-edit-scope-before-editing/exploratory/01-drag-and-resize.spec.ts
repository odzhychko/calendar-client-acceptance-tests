import { test } from "../../fixtures.ts";

// Exploratory session. Charter: the PR does not mention changing occurrences
// in the grid (drag & drop, resize). Which scope do they use, and how do the
// changed occurrences behave in the new edit modes afterwards?
//
// Found: drag & drop and resize change just that occurrence, without asking;
// fine. A later rename in "entire series" leaves those occurrences with the
// old title (passing series changes on is a follow-up in the PR).

test.describe("01 Drag and resize in the grid", () => {
  test("Drag and resize occurrences of a recurring event, then rename the series", async ({
    server,
    user,
  }) => {
    const teamSync = await server.addEvent("Team sync", {
      daily: "monday–friday",
      at: "14:00–15:00",
    });

    // Drag Wednesday's "Team sync" to Thursday 4:00 PM — it moves, without
    // asking which occurrences to change
    await user.openWeek("wednesday");
    await user.dragEvent("Team sync", "wednesday", "thursday", "16:00");
    await user.seesWeek({
      "monday–friday": "Team sync 14:00–15:00",
      wednesday: [],
      thursday: ["Team sync 14:00–15:00", "Team sync 16:00–17:00"],
    });

    // Drag the lower edge of Tuesday's "Team sync" to 4:00 PM — it ends at 4:00
    // PM, without asking
    await user.resizeEvent("Team sync", "tuesday", "16:00");
    await user.sees("Team sync", "tuesday", "14:00–16:00");

    // Open Tuesday's "Team sync" and click "Edit" — like any changed
    // occurrence, it offers "this occurrence" and "entire series" only
    const popover = await user.openEvent("Team sync", "tuesday");
    await popover.openEditMenu();
    await popover.offersEditModes(["this occurrence", "entire series"]);

    // Choose "Edit entire series", change the title to "Daily sync" and click
    // "Update" — the popover closes
    await popover.chooseEditMode("entire series");
    await popover.setTitle("Daily sync");
    await popover.update();

    // Monday, Thursday and Friday are "Daily sync"; the resized and the moved
    // occurrence keep "Team sync"
    await user.seesWeek({
      "monday–friday": "Daily sync 14:00–15:00",
      tuesday: "Team sync 14:00–16:00",
      wednesday: [],
      thursday: ["Daily sync 14:00–15:00", "Team sync 16:00–17:00"],
    });

    await server.hasAsAdded(teamSync, {
      title: "Daily sync",
      changed: {
        tuesday: { title: "Team sync", at: "14:00–16:00" },
        wednesday: { title: "Team sync", on: "thursday", at: "16:00–17:00" },
      },
    });
  });
});
