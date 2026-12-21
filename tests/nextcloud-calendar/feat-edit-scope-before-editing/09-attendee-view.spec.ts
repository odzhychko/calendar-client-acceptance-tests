import { test } from "../fixtures.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("09 Attendee view", () => {
  test('09-01 As an attendee of a recurring event, open a normal occurrence — a plain "Edit" button (entire series), no menu', async ({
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

    // Open Wednesday's "Project review" — a plain "Edit" button, no menu
    await user.openWeek("wednesday");
    const popover = await user.openEvent("Project review", "wednesday");
    await popover.hasPlainEditButton();

    // Click "Edit" — the changes apply to the entire series
    await popover.edit();
    await popover.showsEditMode("entire series");
  });

  test('09-02 As an attendee, open an exception — a plain "Edit" button (this occurrence), no menu', async ({
    server,
    user,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = await server.setMyEmailAddress();
    // An invitation from someone else
    await server.addEvent("Project review", {
      daily: "monday–friday",
      at: "14:00–15:00",
      changed: {
        wednesday: { at: "16:00–17:00", title: "Project review (moved)" },
      },
      organizer: "organizer@example.com",
      attendees: [email],
    });

    // Open Wednesday's "Project review (moved)" — a plain "Edit" button, no
    // menu
    await user.openWeek("wednesday");
    const popover = await user.openEvent("Project review (moved)");
    await popover.hasPlainEditButton();

    // Click "Edit" — the changes apply to this occurrence only
    await popover.edit();
    await popover.showsEditMode("this occurrence");
  });
});
