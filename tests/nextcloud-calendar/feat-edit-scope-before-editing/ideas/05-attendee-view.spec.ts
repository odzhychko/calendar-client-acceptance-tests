import { expect, test } from "../../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("05 Attendee view", () => {
  test('As an attendee, accept from an occurrence — "Accept entire series" accepts the series', async ({
    server,
    user,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = await server.setMyEmailAddress();
    // An invitation from someone else
    const projectReview = await server.addEvent("Project review", {
      daily: "monday–friday",
      at: "14:00–15:00",
      organizer: "organizer@example.com",
      attendees: [email],
    });

    // Open Wednesday's "Project review" and click "Accept entire series" — the
    // popover closes
    await user.openWeek("wednesday");
    const popover = await user.openEvent("Project review", "wednesday");
    await popover.offersAccept("entire series");
    await popover.accept();
    await popover.isClosed();

    // Open Friday's "Project review" — it is accepted: no "Accept" button
    const friday = await user.openEvent("Project review", "friday");
    // Loaded, so that the missing button is not just not shown yet
    await friday.hasPlainEditButton();
    await friday.hasNoAcceptButton();

    await server.hasAsAdded(projectReview, {
      attendees: expect.arrayContaining([{ email, status: "ACCEPTED" }]),
    });
  });

  test('As an attendee, accept from a changed occurrence — "Accept this occurrence" accepts only that one', async ({
    server,
    user,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = await server.setMyEmailAddress();
    // An invitation from someone else
    const projectReview = await server.addEvent("Project review", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: {
        wednesday: { at: "16:00–17:00", title: "Project review (moved)" },
      },
      organizer: "organizer@example.com",
      attendees: [email],
    });

    // Open Wednesday's "Project review (moved)" and click "Accept this
    // occurrence" — the popover closes
    await user.openWeek("wednesday");
    const popover = await user.openEvent("Project review (moved)");
    await popover.offersAccept("this occurrence");
    await popover.accept();
    await popover.isClosed();

    // Open Friday's "Project review" — not accepted yet: "Accept entire series"
    const friday = await user.openEvent("Project review", "friday");
    await friday.offersAccept("entire series");

    await server.hasAsAdded(projectReview, {
      attendees: expect.arrayContaining([{ email, status: "NEEDS-ACTION" }]),
      changed: {
        wednesday: {
          attendees: expect.arrayContaining([{ email, status: "ACCEPTED" }]),
        },
      },
    });
  });

  test('As an attendee of a non-recurring event — a plain "Edit", and no hint while editing', async ({
    server,
    user,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = await server.setMyEmailAddress();
    // An invitation from someone else
    await server.addEvent("Client meeting", {
      on: "wednesday",
      at: "10:00–11:00",
      organizer: "organizer@example.com",
      attendees: [email],
    });

    // Open "Client meeting" — a plain "Edit" button, no menu
    await user.openWeek("wednesday");
    const popover = await user.openEvent("Client meeting");
    await popover.hasPlainEditButton();

    // Click "Edit" — the popover is editing, without a hint which occurrences
    // change
    await popover.edit();
    await popover.hasUpdateButton();
    await popover.showsNoEditModeHint();
  });

  test('As an attendee, open an occurrence in the full editor — no "Edit" menu; it opens editing the entire series', async ({
    server,
    user,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = await server.setMyEmailAddress();
    // An invitation from someone else
    await server.addEvent("Project review", {
      daily: "monday–friday",
      at: "14:00–15:00",
      organizer: "organizer@example.com",
      attendees: [email],
    });
    // Calendar settings → "Simple event editor" off
    await user.turnOffSimpleEditor();

    // Open Wednesday's "Project review" — the full editor opens editing the
    // entire series, without "Edit" in the header
    await user.openWeek("wednesday");
    const editor = await user.openEventInFullEditor(
      "Project review",
      "wednesday",
    );
    await editor.showsEditMode("entire series");
    await editor.isEditing();
    await editor.hasNoEditMenu();
  });
});
