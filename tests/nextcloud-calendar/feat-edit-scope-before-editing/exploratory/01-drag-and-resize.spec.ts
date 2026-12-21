import { thisWeek } from "../../../support/dates.ts";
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
    app,
  }) => {
    // Every day from Monday to Friday this week
    const tuesday = thisWeek("tuesday");
    const wednesday = thisWeek("wednesday");
    const thursday = thisWeek("thursday");
    await server.addEvent({
      summary: "Team sync",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
    });

    // Drag Wednesday's "Team sync" to Thursday 4:00 PM — it moves, without
    // asking which occurrences to change
    await app.openWeek(wednesday);
    await app.dragEvent("Team sync", wednesday, thursday, "16:00");
    await app.expectNoEvent("Team sync", wednesday);
    await app.expectEventCount("Team sync", 2, thursday);

    // Drag the lower edge of Tuesday's "Team sync" to 4:00 PM — it ends at 4:00
    // PM, without asking
    await app.resizeEvent("Team sync", tuesday, "16:00");
    await app.expectEvent("Team sync", tuesday, {
      from: "14:00",
      to: "16:00",
    });

    // Open Tuesday's "Team sync" and click "Edit" — like any changed
    // occurrence, it offers "this occurrence" and "entire series" only
    const popover = await app.openEvent("Team sync", tuesday);
    await popover.openEditMenu();
    await popover.expectEditModeChoices(["occurrence", "series"]);

    // Choose "Edit entire series", change the title to "Daily sync" and click
    // "Update" — the popover closes
    await popover.chooseEditMode("series");
    await popover.setTitle("Daily sync");
    await popover.update();
    await popover.expectClosed();

    // Monday, Thursday and Friday are "Daily sync"; the resized and the moved
    // occurrence keep "Team sync"
    await app.expectEventCount("Daily sync", 3);
    await app.expectEvent("Team sync", tuesday);
    await app.expectEvent("Team sync", thursday);

    await server.expectEvent("Daily sync", {
      exceptions: [
        { occurrence: { date: tuesday }, endDate: tuesday, to: "16:00" },
        { occurrence: { date: wednesday }, date: thursday, from: "16:00" },
      ],
    });
  });
});
