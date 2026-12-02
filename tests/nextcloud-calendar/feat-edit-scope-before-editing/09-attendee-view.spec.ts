import { addDays, thisWeek } from "../../support/dates.ts";
import { vevent } from "../../support/ical.ts";
import { setEmail } from "../../support/nextcloud.ts";
import { expect, test } from "../fixtures.ts";
import { editModeHints } from "../pages/EventPopover.ts";

// All events are around the current week; times are in the browser's time zone.

test.describe("09 Attendee view", () => {
  test('09-01 As an attendee of a recurring event, open a normal occurrence — a plain "Edit" button (entire series), no menu', async ({
    caldav,
    calendar,
    request,
    story,
    user,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = `${user.userId}@example.com`;
    await setEmail(request, user, email);
    // An invitation from someone else: five Wednesdays, from two weeks ago to
    // in two weeks
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Project review",
        date: addDays(wednesday, -14),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
        organizer: "organizer@example.com",
        attendees: [email],
      }),
    );

    const popover = await story.step(
      'Open "Project review" this Wednesday — a plain "Edit" button, no menu',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Project review");
        await expect(popover.editButton).toBeVisible();
        await expect(popover.editMenuButton).toBeHidden();
        return popover;
      },
    );

    await story.step(
      'Click "Edit" — the changes apply to the entire series',
      async () => {
        await popover.startEditing();
        await expect(popover.editModeHint).toHaveText(editModeHints.series);
      },
    );
  });

  test('09-02 As an attendee, open an exception — a plain "Edit" button (this occurrence), no menu', async ({
    caldav,
    calendar,
    request,
    story,
    user,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = `${user.userId}@example.com`;
    await setEmail(request, user, email);
    // An invitation from someone else: five Wednesdays, from two weeks ago to
    // in two weeks; this Wednesday's occurrence is moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Project review",
        date: addDays(wednesday, -14),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=WEEKLY;COUNT=5",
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
      }),
    );

    const popover = await story.step(
      'Open "Project review (moved)" this Wednesday — a plain "Edit" button, no menu',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Project review (moved)");
        await expect(popover.editButton).toBeVisible();
        await expect(popover.editMenuButton).toBeHidden();
        return popover;
      },
    );

    await story.step(
      'Click "Edit" — the changes apply to this occurrence only',
      async () => {
        await popover.startEditing();
        await expect(popover.editModeHint).toHaveText(editModeHints.occurrence);
      },
    );
  });
});
