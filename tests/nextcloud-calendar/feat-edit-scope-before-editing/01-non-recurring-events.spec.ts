import { icalDate, longDate, thisWeek } from "../../support/dates.ts";
import { vevent } from "../../support/ical.ts";
import { expect, test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("01 Non-recurring events", () => {
  test("01-01 Create a new event and save it — it appears correctly on the grid", async ({
    caldav,
    calendar,
    story,
  }) => {
    const wednesday = thisWeek("wednesday");

    const popover = await story.step(
      "Click this Wednesday at 11:00 — the editor for a new event opens",
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.clickTimeSlot(wednesday, "11:00");
        await expect(popover.title).toBeEditable();
        return popover;
      },
    );

    await story.step('Enter the title "Lunch" and click "Save"', async () => {
      await popover.title.fill("Lunch");
      await popover.saveButton.click();
      await expect(popover.root).toBeHidden();
    });

    await story.step(
      'The grid shows "Lunch" on Wednesday from 11:00 to 11:30',
      async () => {
        await expect(calendar.event("Lunch")).toHaveAccessibleName(
          `Lunch, ${longDate(wednesday)} at 11:00 AM to 11:30 AM`,
        );
      },
    );

    const stored = await caldav.findEvents("Lunch");
    expect(stored).toHaveLength(1);
    expect(stored[0]).toContain(
      `DTSTART;TZID=Europe/Berlin:${icalDate(wednesday)}T110000`,
    );
    expect(stored[0]).toContain(
      `DTEND;TZID=Europe/Berlin:${icalDate(wednesday)}T113000`,
    );
  });

  test('01-02 Open an existing non-recurring event — the popover shows a plain "Edit" button; edit the title and save — it updates correctly', async ({
    caldav,
    calendar,
    story,
  }) => {
    const monday = thisWeek("monday");

    const uid = await caldav.putEvent(
      vevent({
        summary: "Dentist",
        date: monday,
        from: "10:00",
        to: "11:00",
      }),
    );

    const popover = await story.step('Open "Dentist"', async () => {
      await calendar.goto("timeGridWeek", monday);
      return calendar.openEvent("Dentist");
    });

    await story.step(
      'The popover shows a plain "Edit" button, not a menu',
      async () => {
        await expect(popover.editButton).toBeVisible();
        await expect(popover.editMenuButton).toBeHidden();
      },
    );

    await story.step('Click "Edit" — the editor opens directly', async () => {
      await popover.startEditing();
      await expect(popover.title).toBeEditable();
    });

    await story.step(
      'Change the title and click "Update" — the popover closes; the grid shows the new title',
      async () => {
        await popover.title.fill("Dentist appointment");
        await popover.updateButton.click();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Dentist appointment")).toBeVisible();
      },
    );

    expect(await caldav.getEvent(uid)).toContain("SUMMARY:Dentist appointment");
  });

  test("01-03 Move a non-recurring event to a different calendar — it moves without duplicating", async ({
    caldav,
    calendar,
    story,
  }) => {
    const monday = thisWeek("monday");

    await caldav.createCalendar("work", "Work");
    await caldav.putEvent(
      vevent({
        summary: "Dentist",
        date: monday,
        from: "10:00",
        to: "11:00",
      }),
      "personal",
    );

    const popover = await story.step(
      'Open "Dentist" from the calendar "Personal" and click "Edit"',
      async () => {
        await calendar.goto("timeGridWeek", monday);
        const popover = await calendar.openEvent("Dentist");
        await expect(popover.calendarPicker).toHaveAccessibleName("Personal");
        await popover.startEditing();
        return popover;
      },
    );

    await story.step('Choose the calendar "Work"', async () => {
      await popover.chooseCalendar("Work");
      await expect(popover.calendarPicker).toHaveAccessibleName("Work");
    });

    await story.step(
      'Click "Update" — the popover closes; the grid shows the event once',
      async () => {
        await popover.updateButton.click();
        await expect(popover.root).toBeHidden();
        await expect(calendar.event("Dentist")).toHaveCount(1);
      },
    );

    await story.step('Open "Dentist" again — it is in "Work"', async () => {
      const again = await calendar.openEvent("Dentist");
      await expect(again.calendarPicker).toHaveAccessibleName("Work");
    });

    expect(await caldav.findEvents("Dentist", "personal")).toHaveLength(0);
    expect(await caldav.findEvents("Dentist", "work")).toHaveLength(1);
  });

  test("01-04 Delete a non-recurring event — the single event disappears", async ({
    caldav,
    calendar,
    story,
  }) => {
    const monday = thisWeek("monday");

    await caldav.putEvent(
      vevent({
        summary: "Dentist",
        date: monday,
        from: "10:00",
        to: "11:00",
      }),
    );
    await caldav.putEvent(
      vevent({
        summary: "Gym",
        date: thisWeek("tuesday"),
        from: "18:00",
        to: "19:00",
      }),
    );

    const popover = await story.step('Open "Dentist"', async () => {
      await calendar.goto("timeGridWeek", monday);
      return calendar.openEvent("Dentist");
    });

    await story.step('Open "Actions" and click "Delete"', async () => {
      await popover.delete();
      await expect(popover.root).toBeHidden();
    });

    await story.step(
      'The grid no longer shows "Dentist"; "Gym" is still there',
      async () => {
        await expect(calendar.event("Dentist")).toHaveCount(0);
        await expect(calendar.event("Gym")).toBeVisible();
      },
    );

    expect(await caldav.findEvents("Dentist")).toHaveLength(0);
    expect(await caldav.findEvents("Gym")).toHaveLength(1);
  });
});
