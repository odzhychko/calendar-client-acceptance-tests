import { thisWeek } from "../../../support/dates.ts";
import { expect, test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("05 Attendee view", () => {
  test('As an attendee, accept from an occurrence — "Accept entire series" accepts the series', async ({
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

    // Open Wednesday's "Project review" and click "Accept entire series" — the
    // popover closes
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Project review", wednesday);
    await popover.expectAcceptScope("series");
    await popover.accept();
    await popover.expectClosed();

    // Open Friday's "Project review" — it is accepted: no "Accept" button
    const friday = await app.openEvent("Project review", thisWeek("friday"));
    // Loaded, so that the missing button is not just not shown yet
    await friday.expectPlainEditButton();
    await friday.expectNoAcceptButton();

    await server.expectEvent("Project review", {
      attendees: expect.arrayContaining([{ email, status: "ACCEPTED" }]),
    });
  });

  test('As an attendee, accept from a changed occurrence — "Accept this occurrence" accepts only that one', async ({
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

    // Open Wednesday's "Project review (moved)" and click "Accept this
    // occurrence" — the popover closes
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Project review (moved)");
    await popover.expectAcceptScope("occurrence");
    await popover.accept();
    await popover.expectClosed();

    // Open Friday's "Project review" — not accepted yet: "Accept entire series"
    const friday = await app.openEvent("Project review", thisWeek("friday"));
    await friday.expectAcceptScope("series");

    await server.expectEvent("Project review", {
      attendees: expect.arrayContaining([{ email, status: "NEEDS-ACTION" }]),
      exceptions: [
        {
          attendees: expect.arrayContaining([{ email, status: "ACCEPTED" }]),
        },
      ],
    });
  });

  test('As an attendee of a non-recurring event — a plain "Edit", and no hint while editing', async ({
    server,
    app,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = await server.setMyEmailAddress();
    // An invitation from someone else, on Wednesday
    const wednesday = thisWeek("wednesday");
    await server.addEvent({
      summary: "Client meeting",
      date: wednesday,
      from: "10:00",
      to: "11:00",
      organizer: "organizer@example.com",
      attendees: [email],
    });

    // Open "Client meeting" — a plain "Edit" button, no menu
    await app.openWeek(wednesday);
    const popover = await app.openEvent("Client meeting");
    await popover.expectPlainEditButton();

    // Click "Edit" — the popover is editing, without a hint which occurrences
    // change
    await popover.edit();
    await popover.expectUpdateButton();
    await popover.expectNoEditModeHint();
  });

  test('As an attendee, open an occurrence in the full editor — no "Edit" menu; it opens editing the entire series', async ({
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
    // Calendar settings → "Simple event editor" off
    await app.turnOffSimpleEditor();

    // Open Wednesday's "Project review" — the full editor opens editing the
    // entire series, without "Edit" in the header
    await app.openWeek(wednesday);
    const editor = await app.openEventInFullEditor("Project review", wednesday);
    await editor.expectEditMode("series");
    await editor.expectEditing();
    await editor.expectNoEditMenu();
  });
});
