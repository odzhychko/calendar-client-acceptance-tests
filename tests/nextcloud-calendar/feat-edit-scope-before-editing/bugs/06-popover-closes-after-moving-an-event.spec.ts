import { icalDate, longDate, thisWeek } from "../../../support/dates.ts";
import { vevent } from "../../../support/ical.ts";
import { knownBug } from "../../../support/known-bug.ts";
import { expect, test } from "../../fixtures.ts";

// Bug: after changing the time of a non-recurring event in the popover and
// clicking "Update", the popover closes. After changing only the title it
// returns to showing the event (01-02), as it did for every change before the
// PR.
//
// After saving, saveAndView in src/views/EditSimple.vue now calls finishEdit
// (src/store/calendarObjectInstance.js), which looks the opened occurrence up
// again by the start it was opened with (existingEvent.recurrenceId). An
// event that got a new start has no occurrence at its old start, so finishEdit
// returns false and the popover closes ("The occurrence is gone e.g. after
// splitting the series or moving its dates"). For a non-recurring event
// nothing is gone. A changed occurrence keeps its RECURRENCE-ID, so "this
// occurrence" with a new time returns to showing it.
//
// New in the PR: before, saveAndView returned to showing the event without
// looking it up.

test.describe("06 Popover closes after moving an event", () => {
  test(
    'Change the time of a non-recurring event in the popover and click "Update" — the popover shows the event at its new time',
    knownBug(
      "branch",
      "After saving a new time, the popover closes instead of showing the event: it looks the event up by its old start",
    ),
    async ({ caldav, calendar, story }) => {
      // Wednesday this week, 10:00 to 11:00
      const wednesday = thisWeek("wednesday");
      await caldav.putEvent(
        vevent({
          summary: "Dentist",
          date: wednesday,
          from: "10:00",
          to: "11:00",
        }),
      );

      const popover = await story.step(
        'Open "Dentist", click "Edit" and change the start time to 12:00 PM',
        async () => {
          await calendar.goto("timeGridWeek", wednesday);
          const popover = await calendar.openEvent("Dentist", wednesday);
          await popover.startEditing();
          await popover.setStartTime("12:00");
          return popover;
        },
      );

      await story.step(
        'Click "Update" — the popover shows "Dentist" at 12:00 PM, with "Edit" to change it again',
        async () => {
          await popover.updateButton.click();
          await expect(
            calendar.event("Dentist", wednesday),
          ).toHaveAccessibleName(
            `Dentist, ${longDate(wednesday)} at 12:00 PM to 1:00 PM`,
          );
          await expect(popover.root).toBeVisible();
          await expect(popover.editButton).toBeVisible();
        },
      );

      const stored = await caldav.findEvents("Dentist");
      expect(stored).toHaveLength(1);
      expect(stored[0]).toContain(
        `DTSTART;TZID=Europe/Berlin:${icalDate(wednesday)}T120000`,
      );
    },
  );
});
