import { icalDate, longDate, thisWeek } from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { expect, test } from "../../fixtures.ts";
import { editModeHints } from "../../pages/EventPopover.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("06 General", () => {
  test('All-day series: choose "this occurrence", change the title, save — only that day changes', async ({
    caldav,
    calendar,
    story,
  }) => {
    // All day, every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Office day",
        date: thisWeek("monday"),
        allDay: true,
        rrule: "FREQ=DAILY;COUNT=5",
      }),
    );

    const popover = await story.step(
      'Open Wednesday\'s "Office day", choose "Edit this occurrence", change the title to "Remote day" and click "Update"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Office day", wednesday);
        await popover.startEditing("occurrence");
        await expect(popover.editModeHint).toHaveText(editModeHints.occurrence);
        await popover.title.fill("Remote day");
        await popover.updateButton.click();
        await expect(popover.editMenuButton).toBeVisible();
        return popover;
      },
    );

    await story.step(
      'Close the popover — Wednesday is "Remote day", the other days "Office day"',
      async () => {
        await popover.close();
        await expect(calendar.event("Remote day", wednesday)).toBeVisible();
        await expect(calendar.event("Office day")).toHaveCount(4);
      },
    );

    const stored = await caldav.findEvents("Office day");
    expect(stored).toHaveLength(1);
    const { exceptions } = splitEvent(stored[0]);
    expect(exceptions).toHaveLength(1);
    expect(exceptions[0]).toContain(
      `RECURRENCE-ID;VALUE=DATE:${icalDate(wednesday)}`,
    );
    expect(exceptions[0]).toContain("SUMMARY:Remote day");
  });

  test('All-day series: choose "entire series", change the title, save — every day changes', async ({
    caldav,
    calendar,
    story,
  }) => {
    // All day, every day from Monday to Friday this week
    const monday = thisWeek("monday");
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Office day",
        date: monday,
        allDay: true,
        rrule: "FREQ=DAILY;COUNT=5",
      }),
    );

    const popover = await story.step(
      'Open Wednesday\'s "Office day", choose "Edit entire series", change the title to "Remote day" and click "Update"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Office day", wednesday);
        await popover.startEditing("series");
        await expect(popover.editModeHint).toHaveText(editModeHints.series);
        await popover.title.fill("Remote day");
        await popover.updateButton.click();
        await expect(popover.editMenuButton).toBeVisible();
        return popover;
      },
    );

    await story.step(
      'Close the popover — every day is "Remote day"',
      async () => {
        await popover.close();
        await expect(calendar.event("Remote day")).toHaveCount(5);
        await expect(calendar.event("Office day")).toHaveCount(0);
      },
    );

    expect(await caldav.findEvents("Office day")).toHaveLength(0);
    const stored = await caldav.findEvents("Remote day");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    expect(series).toContain(`DTSTART;VALUE=DATE:${icalDate(monday)}`);
    expect(series).toContain("RRULE:FREQ=DAILY;COUNT=5");
    expect(exceptions).toHaveLength(0);
  });

  test("Non-recurring event: change the time and the location, save — both are saved", async ({
    caldav,
    calendar,
    story,
  }) => {
    // A single event on Wednesday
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
      'Open "Dentist", click "Edit", change the start time to 11:00 AM and set the location "Main Street 1"',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Dentist");
        await popover.startEditing();
        await popover.setStartTime("11:00");
        await popover.locationInput.fill("Main Street 1");
        return popover;
      },
    );

    await story.step('Click "Update" — "Dentist" is at 11:00 AM', async () => {
      await popover.updateButton.click();
      await expect(calendar.event("Dentist")).toHaveAccessibleName(
        `Dentist, ${longDate(wednesday)} at 11:00 AM to 12:00 PM`,
      );
    });

    const stored = await caldav.findEvents("Dentist");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(wednesday)}T110000`,
    );
    expect(stored[0]).toContain("LOCATION:Main Street 1");
  });
});
