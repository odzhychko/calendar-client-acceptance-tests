# Ideas for further tests

Cases that came up while automating tests, to follow up later.

## Nextcloud Calendar: feat/edit-scope-before-editing

Beyond the PR's testing checklist (`tests/nextcloud-calendar/feat-edit-scope-before-editing/`).

### Entire series

- **Time change without exceptions.** 03-03 fails at the "Remove modified occurrences?" dialog
  (a bug, see the 03-03 story), which hides whether the series itself moves correctly. A variant without
  an exception would test "the whole series moves, past occurrences included" on its own.
- **Exception created through the UI.** The PR's setup creates the exception with "Edit this
  occurrence"; the tests seed it over CalDAV. Both trigger the 03-03 dialog (checked manually
  during exploration); a test variant could lock that in.
- **Exception that only changed its title** (same time): does it follow a series time change, or is
  it reported as orphaned too?
- **Date change in "entire series"** (e.g. move the series from Wednesday to Thursday): what happens
  to exceptions and to the recurrence rule's weekday?
- **Recurrence change that keeps all exceptions** (e.g. 5 → 10 occurrences): no
  "Remove modified occurrences?" dialog.
- **"Cancel" in "Remove modified occurrences?", then close the popover**: "Discard changes?" should
  appear, and nothing is saved.
- **Exception's own title after a series title change (03-06)**: currently not asserted; the PR
  lists "passing series changes on to exceptions" as a follow-up. A test could document the
  current behavior.
- **"Entire series" opened from an exception shows the first occurrence's date** (like 03-02, but
  starting from an exception).
- **Move the series to another calendar starting from an exception.**

### This occurrence

- **Recurrence summary counts from the opened occurrence.** In "this occurrence" on the third of
  five weekly occurrences, the editor shows "Weekly on Wednesday 3 times" ("entire series" shows
  "5 times"). Misleading; compare with the calendar's main branch and, if new, add a test.

### Delete

- **"Delete this and future" with later exceptions**: are exceptions after the cut removed too, or
  left as orphans in the object?
- **First occurrence's delete options**: like 02-02, only "this occurrence" and "entire series"
  (delete follows the edit rules).
- **Delete "this occurrence" on the last remaining occurrence**: does the object go away, or stay
  with every occurrence excluded?
- **Trash bin**: a deleted series shows up there and can be restored with its exceptions.
- **06-05 variant in "this and future"**: delete while editing a split that was not saved yet.

### Auto-save and shortcuts

- **Other ways of leaving the editor**: the week arrows, "Today", another view, a link. They are
  route changes like Back, so with the route guards not running (see the 07-02 story) edits are
  probably lost there too.
- **The full editor**: `EditFull` gets its route guards from the same mixin, so Back from the full
  editor likely loses edits as well.
- **Escape while editing**: "Discard changes?" like clicking outside (07-01).
- **"Cancel" in "Discard changes?"**: the popover keeps editing, with the changes.
- **Other shortcuts**: Ctrl+Delete deletes only non-recurring events; Ctrl+D duplicates.

### Full editor

- **"Copy link" without an occurrence** (`/apps/calendar/object/<uid>`) redirects with the
  occurrence `next`, which only the route guards resolve; with the guards not running (07-02) it
  may show "Event does not exist". "Copy link" with an occurrence and the simple editor turned on
  opens the popover, not the full editor.
- **08-03 with "this occurrence" and "this and future"**, and saving from the full editor in each
  mode.
- **Delete from the full editor's actions menu**: the same scopes as the popover (06).
- **Close the full editor with unsaved changes**: "Discard changes?".

### Attendee view

- **Responding in each mode**: accepting from an occurrence (entire series) should change the
  attendee's PARTSTAT on the series; from an exception, only on the exception.
- **Attendee of a non-recurring event**: a plain "Edit" without a hint.
- **Attendee in the full editor**: no "Edit" menu either.

### General

- All-day recurring events in each edit mode.
- A recurring event in a time zone other than the browser's.
- 01-02 covers changing the title only; the checklist also mentions time and location.
