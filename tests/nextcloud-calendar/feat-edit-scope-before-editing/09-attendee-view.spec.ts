import { thisWeek } from "../../support/dates.ts";
import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("09 Attendee view", () => {
  test('09-01 As an attendee of a recurring event, open a normal occurrence — a plain "Edit" button (entire series), no menu', async ({
    server,
    app,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = await server.setMyEmailAddress();
    // An invitation from someone else: every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Project review",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      organizer: "organizer@example.com",
      attendees: [email],
    });

    // Open Wednesday's "Project review" — a plain "Edit" button, no menu
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Project review", wednesday);
    await popover.expectPlainEditButton();

    // Click "Edit" — the changes apply to the entire series
    await popover.edit();
    await popover.expectEditMode("series");
  });

  test('09-02 As an attendee, open an exception — a plain "Edit" button (this occurrence), no menu', async ({
    server,
    app,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = await server.setMyEmailAddress();
    // An invitation from someone else: every day from Monday to Friday this
    // week; Wednesday's occurrence is moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Project review",
      date: thisWeek("monday"),
      from: "14:00",
      to: "15:00",
      rrule: "FREQ=DAILY;COUNT=5",
      exceptions: [
        {
          occurrence: wednesday,
          from: "16:00",
          to: "17:00",
          summary: "Project review (moved)",
        },
      ],
      organizer: "organizer@example.com",
      attendees: [email],
    });

    // Open Wednesday's "Project review (moved)" — a plain "Edit" button, no
    // menu
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Project review (moved)");
    await popover.expectPlainEditButton();

    // Click "Edit" — the changes apply to this occurrence only
    await popover.edit();
    await popover.expectEditMode("occurrence");
  });
});
