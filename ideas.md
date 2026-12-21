# Ideas for further tests

Cases to follow up later: from testing, and from the issue trackers of the systems under test. Ideas
for the tests themselves (DSL, reports) are at the end.

## Nextcloud Calendar: feat/edit-scope-before-editing

Beyond the PR's testing checklist (`tests/nextcloud-calendar/feat-edit-scope-before-editing/`).

Automated ideas are in `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/`.

Besides cases that came up while testing, ideas come from nextcloud/calendar issues: those linked
from the PR ([#9324] follows up [#7600] and the issues it closed), the earlier attempt at choosing
the mode first ([#9166], with [#9330] and [#9331] mentioned there), and a search of the issue
tracker for recurring events, editing, deleting and auto-save (December 2026). Most issues were
reported before the PR, against the scope menu at save time; the links say where an idea comes from
and what was reported.

### Entire series

- **Exception that only changed its title** (same time): reported as orphaned on a time change too,
  as its RECURRENCE-ID no longer fits (see `bugs/02`). Once that is fixed: does it follow the
  series' new time?
- **Exception's own title after a series title change (03-06)**: currently kept (see
  `exploratory/01`); the PR lists "passing series changes on to exceptions" as a follow-up.
- **End a series before the opened occurrence** ([#9147]): open today's occurrence of a series that
  started weeks ago, choose "entire series" and set "Ends on" to a day last week. The series should
  end there and the opened occurrence disappear; the popover should close without errors. The
  issue's last comment expects this PR to solve finding the series' start.
- **"Ends on" a date** ([#5631], [#5769]): a daily series from Monday, ending on Friday, was
  reported to end on Thursday. Check in "entire series" and "this and future"; related to the UNTIL
  handling in `bugs/02`.
- **Monthly or yearly series to another day** ([#6437]): a yearly event moved from 15 July to 15
  August with "this and future" disappeared this year and stayed in July next year. In the current
  week: move a monthly series from Monday to Tuesday in "entire series" and check BYMONTHDAY, like
  BYDAY in `bugs/01`.
- **"No repeat"** ([#3282]): turn a series into a single event in "entire series": no RRULE left;
  with a changed occurrence, "Remove modified occurrences?" should appear.
- **Timed to all-day and back** ([#2587], [#4009]): checked, the all-day checkbox is disabled in
  "entire series" too: calendar-js does not allow changing all-day for a recurring event
  (`canModifyAllDay`). Not new in the PR.
- **Series whose first occurrence is an exception** ([#6470], [#9166]): e.g. the first occurrence
  was moved, or declined by an attendee. Open a later occurrence and choose "entire series": the
  editor should show the series (its title, date and time), not the exception, and saving changes
  the series. [#9166] had to work around this case. Checked by hand: works (the editor shows the
  series; saving renames the series and keeps the changed first occurrence). Not automated yet.
- **Start and end in different time zones** ([#5897]): moving such a series was reported to
  overwrite DTEND's time zone with DTSTART's.
- **Another calendar, then another time** ([#2964], [#4257]): after moving the series to another
  calendar (03-05), change its time in "entire series": it shows once, in the new calendar's color.

### This occurrence

- **Recurrence summary counts from the opened occurrence.** In "this occurrence" on the third of
  five occurrences, the editor shows "3 times" ("entire series" shows "5 times"). Not new in the PR:
  calendar-js' forkItem shortens COUNT for the opened occurrence.
- **Category or status of one occurrence** ([#2914], [#6655], [#7057]): change the category, or set
  the status to "Cancelled", in "this occurrence": only that occurrence changes. A cancelled
  occurrence was reported to cancel the whole series in attendees' calendars.

### Delete

- **Trash bin**: a deleted series shows up there and can be restored with its exceptions.
- **Delete from the full editor's actions menu**: the same scopes as the popover (06).
- **Two occurrences one after another** ([#3227]): delete Tuesday, then Thursday, without reloading
  (also in the month view): both disappear and both are stored as EXDATE.

### Auto-save and shortcuts

- **Leaving the editor other than with Back**: while editing, a mask covers the page, so the week
  arrows and other links cannot be clicked; check keyboard navigation and links from elsewhere.
- **Other ways out of an edit** (`bugs/04`, `bugs/05`, both fixed on the branch): the edit mode and
  "entire series" changes stayed behind when the editor was left without saving or discarding.
  Check that more ways out clean up too: the Duplicate shortcut, drag and drop after Back (Back
  from the full editor to the popover after "More details" is in `bugs/04`).

### Full editor

- **"Copy link" without an occurrence** (`/apps/calendar/object/<uid>`) redirects with the
  occurrence `next`, which only the route guards resolve; with the guards not running (bugs/04) it
  may show "Event does not exist". "Copy link" with an occurrence and the simple editor turned on
  opens the popover, not the full editor.
- **Read-only calendar** ([#1592]): a recurring event in a calendar shared read-only: no "Edit" menu
  in the popover or the full editor, and "More details" still opens it.
- **"Duplicate", then "More details"** ([#9270]): the duplicate's editor was reported to disappear.

### Attendees and invitations

- **Organizer listed as attendee** ([#9331]): DAVx5 lists the organizer as an ATTENDEE too, and the
  calendar then shows the organizer the attendee view (a plain "Edit", entire series only). Seed
  such an event over CalDAV: the organizer should get the edit mode menu. Checked: the organizer
  gets a plain "Edit". Probably also on main; [#9331] fixes it.
- **Answer one occurrence** ([#9094], [#9330], [#6700], [#4368]): with this PR, an attendee answers
  the whole series from a normal occurrence (09-01); [#9330] adds answering a single occurrence.
  Test both once it is merged.
- **Add or remove an attendee in each mode** ([#7676], [#8513], [#8364]): reported to fail with
  "Failed to save event" (412 when the attendee had answered in the meantime), or not to be saved.
  "Entire series" now edits the series' VEVENT directly.
- **Add an attendee in "entire series" when an occurrence was changed** ([#8450]): the changed
  occurrence was invisible to the new attendee. The PR does not pass series changes on to changed
  occurrences (a follow-up), so the attendee is probably missing there.
- **An attendee drags an occurrence** ([#6751]): an attendee could move the organizer's event in the
  grid.
- **Invitation and cancellation mails per mode** ([#4417], [#9226], [#6517], [#9118]): e.g. deleting
  one occurrence sent a full invitation; "this and future" sends two mails, as it creates a new
  series. Needs a mail catcher (e.g. Mailpit) in `compose.yaml`.

### Reminders

- **Change a reminder in each mode** ([#4862], [#6837], [#4262], [#2707], [#4792]): reminder changes
  on recurring events were reported lost again and again, most recently (Calendar 6.4.1) with "this
  and all future" while "this occurrence" worked; [#2707] only from a past occurrence. Checked in
  the full editor: adding a reminder, alone or with a title change, is saved in all three modes.
  Not checked: changing or removing a reminder, and from a past occurrence.

### Drag and drop

- **Drag an occurrence** ([#4225], [#3281], [#7447]): dragging moves only that occurrence, without
  asking for the mode (`exploratory/01`); users expect the same choice as for "Edit". Check dragging
  the first occurrence, and dragging in the month view.

### Errors and conflicts

- **Saving fails** ([#8513], [#8559]): change the event over CalDAV while it is open in the editor
  (412 on save), or lose write access to the calendar: an error shows, the spinner stops, and the
  editor keeps the changes and the chosen mode.

### General

- A recurring event in a time zone other than the browser's.
- **Confidential series on a shared calendar** ([#5860], [#3888]): for a series shown only as "busy"
  when shared, a deleted occurrence stayed on the shared calendar, and a dragged one showed its
  details.

### Issues the tests already cover

- [#8957], [#8360]: moving a series to another weekday keeps BYDAY: `bugs/01`.
- [#8990], [#8991], [#9017]: editing and deleting the first occurrence on its own: 04-02, 06-01;
  deleting the first remaining one after the first was deleted: `ideas/02`.
- [#6201], [#5602]: after deleting the first occurrence, the next one counts as the first ("this
  and future" is not offered there), and renaming the series from it works: `ideas/01`.
- [#8667]: no "Discard changes?" when the popover closes after saving, in each mode: `ideas/03`
  (the popover closes by itself after "Update").
- [#3355], [#6873], [#7771]: updating, deleting and moving the entire series: 03-01, 03-05, 06-04.
- [#3283], [#5110]: "this and future" on a series with a count: 05-01; with a deleted occurrence
  `bugs/03`.
- [#3352], [#6966]: "Delete this and future" with a changed occurrence, and deleting the last
  occurrence: `ideas/02`.
- [#7785]: the calendar of a changed occurrence can only change in "entire series", which moves the
  series: 04-03, `ideas/01`.
- [#8994], [#9047]: the "Repeat event" dialog hidden behind the popover: 03-04 clicks in it.

### Other issues with recurring events

Not about editing; for a suite on displaying events: [#3673] (EXDATE as a DATE ignored for timed
series), [#5787] (two-day all-day series with an EXDATE shown twice), [#8304] (EXDATE not always
respected), [#2850] (series that ends before its start not shown), [#6230] (past-event styling on
recurring events), [#8343] (no occurrences after 2038).

## The tests themselves

Ideas for the DSL and the reports, not tests of a system under test.

- **One test per edit mode** where a checklist item is the same for each mode: e.g. 02-04 repeats
  one block for "this occurrence", "this and future" and "entire series". A loop over the modes that
  registers one test per mode gives each mode its own story and keeps each test readable top to
  bottom (the loop body is the whole test).
- **A second user as an actor** for the attendee tests: today `09-attendee-view` and
  `ideas/05-attendee-view` seed attendees as email addresses. `server.addUser("Anna")` could return
  a second `CalendarUser`, so that a test checks what the invited person sees after the organizer
  changes one occurrence (and what they can change).
- **The stored week as text in the report**: `server.has()` and `server.hasAsAdded()` could render
  the stored series as a small table of the week next to the screenshot (occurrences, changed ✎,
  deleted ✕), so that what the server holds and what the grid shows can be compared at a glance;
  that is where the known bugs differ.

[#1592]: https://github.com/nextcloud/calendar/issues/1592
[#2587]: https://github.com/nextcloud/calendar/issues/2587
[#2707]: https://github.com/nextcloud/calendar/issues/2707
[#2850]: https://github.com/nextcloud/calendar/issues/2850
[#2914]: https://github.com/nextcloud/calendar/issues/2914
[#2964]: https://github.com/nextcloud/calendar/issues/2964
[#3227]: https://github.com/nextcloud/calendar/issues/3227
[#3281]: https://github.com/nextcloud/calendar/issues/3281
[#3282]: https://github.com/nextcloud/calendar/issues/3282
[#3283]: https://github.com/nextcloud/calendar/issues/3283
[#3352]: https://github.com/nextcloud/calendar/issues/3352
[#3355]: https://github.com/nextcloud/calendar/issues/3355
[#3673]: https://github.com/nextcloud/calendar/issues/3673
[#3888]: https://github.com/nextcloud/calendar/issues/3888
[#4009]: https://github.com/nextcloud/calendar/issues/4009
[#4225]: https://github.com/nextcloud/calendar/issues/4225
[#4257]: https://github.com/nextcloud/calendar/issues/4257
[#4262]: https://github.com/nextcloud/calendar/issues/4262
[#4368]: https://github.com/nextcloud/calendar/issues/4368
[#4417]: https://github.com/nextcloud/calendar/issues/4417
[#4792]: https://github.com/nextcloud/calendar/issues/4792
[#4862]: https://github.com/nextcloud/calendar/issues/4862
[#5110]: https://github.com/nextcloud/calendar/issues/5110
[#5602]: https://github.com/nextcloud/calendar/issues/5602
[#5631]: https://github.com/nextcloud/calendar/issues/5631
[#5769]: https://github.com/nextcloud/calendar/issues/5769
[#5787]: https://github.com/nextcloud/calendar/issues/5787
[#5860]: https://github.com/nextcloud/calendar/issues/5860
[#5897]: https://github.com/nextcloud/calendar/issues/5897
[#6201]: https://github.com/nextcloud/calendar/issues/6201
[#6230]: https://github.com/nextcloud/calendar/issues/6230
[#6437]: https://github.com/nextcloud/calendar/issues/6437
[#6470]: https://github.com/nextcloud/calendar/issues/6470
[#6517]: https://github.com/nextcloud/calendar/issues/6517
[#6655]: https://github.com/nextcloud/calendar/issues/6655
[#6700]: https://github.com/nextcloud/calendar/issues/6700
[#6751]: https://github.com/nextcloud/calendar/issues/6751
[#6837]: https://github.com/nextcloud/calendar/issues/6837
[#6873]: https://github.com/nextcloud/calendar/issues/6873
[#6966]: https://github.com/nextcloud/calendar/issues/6966
[#7057]: https://github.com/nextcloud/calendar/issues/7057
[#7447]: https://github.com/nextcloud/calendar/issues/7447
[#7600]: https://github.com/nextcloud/calendar/pull/7600
[#7676]: https://github.com/nextcloud/calendar/issues/7676
[#7771]: https://github.com/nextcloud/calendar/issues/7771
[#7785]: https://github.com/nextcloud/calendar/issues/7785
[#8304]: https://github.com/nextcloud/calendar/issues/8304
[#8343]: https://github.com/nextcloud/calendar/issues/8343
[#8360]: https://github.com/nextcloud/calendar/issues/8360
[#8364]: https://github.com/nextcloud/calendar/issues/8364
[#8450]: https://github.com/nextcloud/calendar/issues/8450
[#8513]: https://github.com/nextcloud/calendar/issues/8513
[#8559]: https://github.com/nextcloud/calendar/issues/8559
[#8667]: https://github.com/nextcloud/calendar/issues/8667
[#8957]: https://github.com/nextcloud/calendar/issues/8957
[#8990]: https://github.com/nextcloud/calendar/issues/8990
[#8991]: https://github.com/nextcloud/calendar/issues/8991
[#8994]: https://github.com/nextcloud/calendar/issues/8994
[#9017]: https://github.com/nextcloud/calendar/issues/9017
[#9047]: https://github.com/nextcloud/calendar/issues/9047
[#9094]: https://github.com/nextcloud/calendar/issues/9094
[#9118]: https://github.com/nextcloud/calendar/issues/9118
[#9147]: https://github.com/nextcloud/calendar/issues/9147
[#9166]: https://github.com/nextcloud/calendar/pull/9166
[#9226]: https://github.com/nextcloud/calendar/issues/9226
[#9270]: https://github.com/nextcloud/calendar/issues/9270
[#9324]: https://github.com/nextcloud/calendar/pull/9324
[#9330]: https://github.com/nextcloud/calendar/pull/9330
[#9331]: https://github.com/nextcloud/calendar/pull/9331
