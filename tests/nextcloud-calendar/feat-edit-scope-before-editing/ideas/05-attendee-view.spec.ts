import { thisWeek } from "../../../support/dates.ts";
import { splitEvent, vevent } from "../../../support/ical.ts";
import { setEmail } from "../../../support/nextcloud.ts";
import { expect, test } from "../../fixtures.ts";
import { editModeHints } from "../../pages/EventPopover.ts";

// All events are in the current week; times are in the browser's time zone.

test.describe("05 Attendee view", () => {
  test('As an attendee, accept from an occurrence — "Accept entire series" accepts the series', async ({
    caldav,
    calendar,
    request,
    story,
    user,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = `${user.userId}@example.com`;
    await setEmail(request, user, email);
    // An invitation from someone else: every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Project review",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
        organizer: "organizer@example.com",
        attendees: [email],
      }),
    );

    await story.step(
      'Open Wednesday\'s "Project review" and click "Accept entire series" — the popover closes',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Project review", wednesday);
        await expect(popover.acceptButton).toHaveText("Accept entire series");
        await popover.acceptButton.click();
        await expect(popover.root).toBeHidden();
      },
    );

    await story.step(
      'Open Friday\'s "Project review" — it is accepted: no "Accept" button',
      async () => {
        const friday = await calendar.openEvent(
          "Project review",
          thisWeek("friday"),
        );
        // Loaded, so that the missing button is not just not shown yet
        await expect(friday.editButton).toBeVisible();
        await expect(friday.acceptButton).toBeHidden();
      },
    );

    const stored = await caldav.findEvents("Project review");
    expect(stored).toHaveLength(1);
    const { series } = splitEvent(stored[0]);
    const attendee = series
      .split(/\r?\n/)
      .find((line) => line.startsWith("ATTENDEE") && line.includes(email));
    expect(attendee).toContain("PARTSTAT=ACCEPTED");
  });

  test('As an attendee, accept from a changed occurrence — "Accept this occurrence" accepts only that one', async ({
    caldav,
    calendar,
    request,
    story,
    user,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = `${user.userId}@example.com`;
    await setEmail(request, user, email);
    // An invitation from someone else: every day from Monday to Friday this
    // week; Wednesday's occurrence is moved to 16:00 and renamed
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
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
      }),
    );

    await story.step(
      'Open Wednesday\'s "Project review (moved)" and click "Accept this occurrence" — the popover closes',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Project review (moved)");
        await expect(popover.acceptButton).toHaveText("Accept this occurrence");
        await popover.acceptButton.click();
        await expect(popover.root).toBeHidden();
      },
    );

    await story.step(
      'Open Friday\'s "Project review" — not accepted yet: "Accept entire series"',
      async () => {
        const friday = await calendar.openEvent(
          "Project review",
          thisWeek("friday"),
        );
        await expect(friday.acceptButton).toHaveText("Accept entire series");
      },
    );

    const stored = await caldav.findEvents("Project review");
    expect(stored).toHaveLength(1);
    const { series, exceptions } = splitEvent(stored[0]);
    const attendee = (vevent: string) =>
      vevent
        .split(/\r?\n/)
        .find((line) => line.startsWith("ATTENDEE") && line.includes(email));
    expect(attendee(series)).toContain("PARTSTAT=NEEDS-ACTION");
    expect(exceptions).toHaveLength(1);
    expect(attendee(exceptions[0])).toContain("PARTSTAT=ACCEPTED");
  });

  test('As an attendee of a non-recurring event — a plain "Edit", and no hint while editing', async ({
    caldav,
    calendar,
    request,
    story,
    user,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = `${user.userId}@example.com`;
    await setEmail(request, user, email);
    // An invitation from someone else, on Wednesday
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Client meeting",
        date: wednesday,
        from: "10:00",
        to: "11:00",
        organizer: "organizer@example.com",
        attendees: [email],
      }),
    );

    const popover = await story.step(
      'Open "Client meeting" — a plain "Edit" button, no menu',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const popover = await calendar.openEvent("Client meeting");
        await expect(popover.editButton).toBeVisible();
        await expect(popover.editMenuButton).toBeHidden();
        return popover;
      },
    );

    await story.step(
      'Click "Edit" — the popover is editing, without a hint which occurrences change',
      async () => {
        await popover.startEditing();
        await expect(popover.updateButton).toBeVisible();
        await expect(popover.editModeHint).toBeHidden();
      },
    );
  });

  test('As an attendee, open an occurrence in the full editor — no "Edit" menu; it opens editing the entire series', async ({
    caldav,
    calendar,
    request,
    story,
    user,
  }) => {
    // The client recognizes the user among the attendees by their email address
    const email = `${user.userId}@example.com`;
    await setEmail(request, user, email);
    // An invitation from someone else: every day from Monday to Friday this week
    const wednesday = thisWeek("wednesday");
    await caldav.putEvent(
      vevent({
        summary: "Project review",
        date: thisWeek("monday"),
        from: "14:00",
        to: "15:00",
        rrule: "FREQ=DAILY;COUNT=5",
        organizer: "organizer@example.com",
        attendees: [email],
      }),
    );
    // Calendar settings → "Simple event editor" off
    await calendar.setSimpleEditor(false);

    await story.step(
      'Open Wednesday\'s "Project review" — the full editor opens editing the entire series, without "Edit" in the header',
      async () => {
        await calendar.goto("timeGridWeek", wednesday);
        const editor = await calendar.openEventInFullEditor(
          "Project review",
          wednesday,
        );
        await expect(editor.editModeHint).toHaveText(editModeHints.series);
        await expect(editor.updateButton).toBeVisible();
        await expect(editor.editMenuButton).toBeHidden();
      },
    );
  });
});
