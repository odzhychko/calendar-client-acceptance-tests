import { nextWeek, test } from "../../fixtures.ts";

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
    user,
  }) => {
    // An unrelated event, to tell when the grid has loaded
    await server.addEvent("Lunch", { on: "tuesday", at: "12:00–13:00" });

    await user.openWeek("wednesday");
    const newEvent = await user.createEventAt("wednesday", "10:00");
    await newEvent.setTitle("Planning");
    await newEvent.repeatEvery("week");
    await newEvent.showsRecurrence("Weekly on Wednesday");
    await newEvent.save();
    await newEvent.isClosed();
    await user.sees("Planning");

    // Open "Planning", choose "Edit entire series" and change the start date to
    // Thursday — the repetition still says "Weekly on Wednesday"
    const popover = await user.editEvent(
      "Planning",
      "wednesday",
      "entire series",
    );
    await popover.setStartDate("thursday");
    await popover.showsStartDate("thursday");
    await popover.showsRecurrence("Weekly on Wednesday");

    // Click "Update" and reload the week — "Planning" is gone from this week:
    // neither on Wednesday nor on Thursday
    await popover.update();
    await user.openWeek("wednesday");
    await user.sees("Lunch");
    // Expected on Thursday: see bugs/01

    // Go to next week — "Planning" is back on Wednesday, not on Thursday
    await user.openWeek(nextWeek("wednesday"));
    // Expected on Thursday: see bugs/01
    await user.sees("Planning");

    await server.has("Planning", {
      on: "thursday",
      at: "10:00",
      timeZone: "Europe/Berlin",
    });
  });
});
