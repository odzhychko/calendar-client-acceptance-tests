import { addDays, thisWeek } from "../../../support/dates.ts";
import { test } from "../../fixtures.ts";

// Exploratory session. Charter: "entire series" now saves date changes ("Dates
// refer to the first occurrence"). Move a series created in the UI to another
// weekday. Weekly, as the weekday matters.
//
// Found: the UI stores a weekly series as "FREQ=WEEKLY;BYDAY=WE". Moving its
// start to Thursday keeps BYDAY=WE: the start no longer fits the rule, so this
// week shows the event on neither day, and the following weeks on Wednesday
// (bugs/01). Not new in the PR, but the PR makes date changes in "entire
// series" a feature.

test.describe("03 Dates in entire series", () => {
  test("Create a weekly event, then move the series to another weekday", async ({
    server,
    app,
  }) => {
    const wednesday = thisWeek("wednesday");
    const thursday = addDays(wednesday, 1);
    // An unrelated event, to tell when the grid has loaded
    await server.addEvent({
      summary: "Lunch",
      date: thisWeek("tuesday"),
      from: "12:00",
      to: "13:00",
    });

    await app.openWeek(wednesday);
    const newEvent = await app.createEventAt(wednesday, "10:00");
    await newEvent.setTitle("Planning");
    await newEvent.repeatEvery("week");
    await newEvent.expectRecurrence("Weekly on Wednesday");
    await newEvent.save();
    await newEvent.expectClosed();
    await app.expectEvent("Planning");

    // Open "Planning", choose "Edit entire series" and change the start date to
    // Thursday — the repetition still says "Weekly on Wednesday"
    const popover = await app.openEvent("Planning");
    await popover.edit("series");
    await popover.setStartDate(thursday);
    await popover.expectStartDate(thursday);
    await popover.expectRecurrence("Weekly on Wednesday");

    // Click "Update" and reload the week — "Planning" is gone from this week:
    // neither on Wednesday nor on Thursday
    await popover.update();
    await popover.expectClosed();
    await app.openWeek(wednesday);
    await app.expectEvent("Lunch");
    // Expected on Thursday: see bugs/01

    // Go to next week — "Planning" is back on Wednesday, not on Thursday
    await app.openWeek(addDays(wednesday, 7));
    // Expected on Thursday: see bugs/01
    await app.expectEvent("Planning");

    await server.expectEvent("Planning", {
      date: thursday,
      from: "10:00",
      timeZone: "Europe/Berlin",
    });
  });
});
