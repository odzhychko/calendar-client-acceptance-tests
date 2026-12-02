# Ideas for further tests

Cases that came up while automating tests, to follow up later.

## Nextcloud Calendar: feat/edit-scope-before-editing

Beyond the PR's testing checklist (`tests/nextcloud-calendar/feat-edit-scope-before-editing/`).

Automated ideas are in `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/`.

### Entire series

- **Exception that only changed its title** (same time): reported as orphaned on a time change too,
  as its RECURRENCE-ID no longer fits (see `bugs/02`). Once that is fixed: does it follow the
  series' new time?
- **Exception's own title after a series title change (03-06)**: currently kept (see
  `exploratory/01`); the PR lists "passing series changes on to exceptions" as a follow-up.
- **Time zone change in "entire series"**: changes DTSTART in place like a time change, so it
  probably has the same problems as `bugs/02`.

### This occurrence

- **Recurrence summary counts from the opened occurrence.** In "this occurrence" on the third of
  five occurrences, the editor shows "3 times" ("entire series" shows "5 times"). Not new in the PR:
  calendar-js' forkItem shortens COUNT for the opened occurrence.

### Delete

- **Trash bin**: a deleted series shows up there and can be restored with its exceptions.
- **Delete from the full editor's actions menu**: the same scopes as the popover (06).

### Auto-save and shortcuts

- **Leaving the editor other than with Back**: while editing, a mask covers the page, so the week
  arrows and other links cannot be clicked; check keyboard navigation and links from elsewhere.

### Full editor

- **"Copy link" without an occurrence** (`/apps/calendar/object/<uid>`) redirects with the
  occurrence `next`, which only the route guards resolve; with the guards not running (07-02) it
  may show "Event does not exist". "Copy link" with an occurrence and the simple editor turned on
  opens the popover, not the full editor.

### General

- A recurring event in a time zone other than the browser's.
- **Popover after moving a single event**: by the code, after "Update" the popover closes when the
  start changed (`finishEdit` looks the event up by its old start), but returns to view mode when
  only the title changed; before the PR it always returned to view mode. Not checked in the app yet.
