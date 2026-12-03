# Test stories

Run 2026-12-03 01:36 UTC

- **Nextcloud Calendar:** feat/edit-scope-before-editing at fa98bc6ddb62
- **Nextcloud server:** v35.0.3 at 7764ef4927e5

✅ 64 passed · ❌ 14 failed

## PR testing checklist

The testing checklist from the PR description, one test per item.

### 01 Non-recurring events

- ✅ [01-01 Create a new event and save it — it appears correctly on the grid](nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events/01-01-create-a-new-event-and-save-it-it-appears-correctly-on-the-grid/README.md)
- ✅ [01-02 Open an existing non-recurring event — the popover shows a plain "Edit" button; edit the title and save — it updates correctly](nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events/01-02-open-an-existing-non-recurring-event-the-popover-shows-a-plain-edit-button/README.md)
- ✅ [01-03 Move a non-recurring event to a different calendar — it moves without duplicating](nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events/01-03-move-a-non-recurring-event-to-a-different-calendar-it-moves-without-duplic/README.md)
- ✅ [01-04 Delete a non-recurring event — the single event disappears](nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events/01-04-delete-a-non-recurring-event-the-single-event-disappears/README.md)

### 02 Choosing the edit mode

- ✅ [02-01 Open a middle occurrence — "Edit" is a menu with "this occurrence", "this and future occurrences" and "entire series"](nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode/02-01-open-a-middle-occurrence-edit-is-a-menu-with-this-occurrence-this-and-futu/README.md)
- ✅ [02-02 Open the first occurrence — the menu offers "this occurrence" and "entire series" only](nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode/02-02-open-the-first-occurrence-the-menu-offers-this-occurrence-and-entire-serie/README.md)
- ✅ [02-03 Open an existing exception — the menu offers "this occurrence" and "entire series" only](nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode/02-03-open-an-existing-exception-the-menu-offers-this-occurrence-and-entire-seri/README.md)
- ✅ [02-04 After choosing a mode, a hint above the title shows it; the mode can't be switched until saving or closing the editor](nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode/02-04-after-choosing-a-mode-a-hint-above-the-title-shows-it-the-mode-can-t-be-sw/README.md)
- ✅ [02-05 The save button is a single "Update" button; no scope menu appears when saving](nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode/02-05-the-save-button-is-a-single-update-button-no-scope-menu-appears-when-savin/README.md)

### 03 Entire series

- ✅ [03-01 Open a middle occurrence, choose "entire series", change a non-date property (e.g. location), save — the change applies to the whole series](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-01-open-a-middle-occurrence-choose-entire-series-change-a-non-date-property-e/README.md)
- ✅ [03-02 Choose "entire series" — the editor shows the series' first occurrence date, and the hint says dates refer to the first occurrence](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-02-choose-entire-series-the-editor-shows-the-series-first-occurrence-date-and/README.md)
- ❌ [03-03 In "entire series", change the time, save — the whole series moves, past occurrences included, without any warning; an existing exception keeps its own time and title](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-03-in-entire-series-change-the-time-save-the-whole-series-moves-past-occurren/README.md)
  - *Known bug, probably new in the branch:* Moving a series to another time no longer moves its changed occurrences along, so saving asks to remove them (see bugs/02)
- ✅ [03-04 In "entire series", change the recurrence so an existing exception no longer fits — "Remove modified occurrences?" appears; Cancel keeps the editor open with nothing saved; Save removes the exception](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-04-in-entire-series-change-the-recurrence-so-an-existing-exception-no-longer-/README.md)
- ✅ [03-05 Move the series to another calendar in "entire series" — the whole series moves, no duplicates left behind](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-05-move-the-series-to-another-calendar-in-entire-series-the-whole-series-move/README.md)
- ✅ [03-06 Open an existing exception, choose "entire series", change the title, save — the series changes](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-06-open-an-existing-exception-choose-entire-series-change-the-title-save-the-/README.md)

### 04 This occurrence

- ✅ [04-01 Open a middle occurrence, choose "this occurrence", change a property, save — only that occurrence changes](nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence/04-01-open-a-middle-occurrence-choose-this-occurrence-change-a-property-save-onl/README.md)
- ✅ [04-02 Open the first occurrence, choose "this occurrence", change the title, save — only the first occurrence changes; the series keeps its start date](nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence/04-02-open-the-first-occurrence-choose-this-occurrence-change-the-title-save-onl/README.md)
- ✅ [04-03 In "this occurrence", the recurrence and calendar pickers are read-only](nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence/04-03-in-this-occurrence-the-recurrence-and-calendar-pickers-are-read-only/README.md)
- ✅ [04-04 Re-open an existing exception with "this occurrence", edit it again, save — just that exception updates](nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence/04-04-re-open-an-existing-exception-with-this-occurrence-edit-it-again-save-just/README.md)

### 05 This and future

- ✅ [05-01 Open a middle occurrence, choose "this and future", change a property, save — the original series ends before that date and a new series starts there with the change; both stay in the original calendar](nextcloud-calendar/feat-edit-scope-before-editing/05-this-and-future/05-01-open-a-middle-occurrence-choose-this-and-future-change-a-property-save-the/README.md)
- ✅ [05-02 In "this and future", the recurrence can be edited and the calendar picker is read-only](nextcloud-calendar/feat-edit-scope-before-editing/05-this-and-future/05-02-in-this-and-future-the-recurrence-can-be-edited-and-the-calendar-picker-is/README.md)

### 06 Delete

- ✅ [06-01 Delete the first occurrence with "Delete this occurrence" — only that date disappears; the rest of the series remains](nextcloud-calendar/feat-edit-scope-before-editing/06-delete/06-01-delete-the-first-occurrence-with-delete-this-occurrence-only-that-date-dis/README.md)
- ✅ [06-02 Delete an existing exception with "Delete entire series" — the whole series is deleted](nextcloud-calendar/feat-edit-scope-before-editing/06-delete/06-02-delete-an-existing-exception-with-delete-entire-series-the-whole-series-is/README.md)
- ✅ [06-03 Delete an existing exception with "Delete this occurrence" — only that occurrence is removed](nextcloud-calendar/feat-edit-scope-before-editing/06-delete/06-03-delete-an-existing-exception-with-delete-this-occurrence-only-that-occurre/README.md)
- ✅ [06-04 Delete a middle occurrence with "this occurrence", "this and future" and "entire series" — each removes exactly that scope](nextcloud-calendar/feat-edit-scope-before-editing/06-delete/06-04-delete-a-middle-occurrence-with-this-occurrence-this-and-future-and-entire/README.md)
- ✅ [06-05 Choose "entire series", change the title without saving, then delete "this occurrence" — the occurrence is removed and the title change is not saved](nextcloud-calendar/feat-edit-scope-before-editing/06-delete/06-05-choose-entire-series-change-the-title-without-saving-then-delete-this-occu/README.md)

### 07 Auto-save and shortcuts

- ✅ [07-01 Edit an occurrence in the popover (any mode), then click outside it — "Discard changes?" appears](nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts/07-01-edit-an-occurrence-in-the-popover-any-mode-then-click-outside-it-discard-c/README.md)
- ❌ [07-02 Edit an occurrence in the popover (any mode), then press the browser's Back button — the changes are saved in the chosen mode, without asking again](nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts/07-02-edit-an-occurrence-in-the-popover-any-mode-then-press-the-browser-s-back-b/README.md)
  - *Known bug, probably also on main:* Saving on leaving the editor never runs: its route guards are in a mixin, where Vue Router does not look for them
- ❌ [07-03 Open event A, then event B; edit B, then press Back to return to A — B's changes are saved before A opens](nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts/07-03-open-event-a-then-event-b-edit-b-then-press-back-to-return-to-a-b-s-change/README.md)
  - *Known bug, probably also on main:* Saving on leaving the editor never runs: its route guards are in a mixin, where Vue Router does not look for them
- ✅ [07-04 In a recurring event, Ctrl+Enter saves in the chosen mode](nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts/07-04-in-a-recurring-event-ctrl-enter-saves-in-the-chosen-mode/README.md)
- ❌ [07-05 After saving in the popover, it returns to view mode; choose a mode again (it can differ), edit, press Back — the changes are saved in the new mode](nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts/07-05-after-saving-in-the-popover-it-returns-to-view-mode-choose-a-mode-again-it/README.md)
  - *Known bug, probably also on main:* Saving on leaving the editor never runs: its route guards are in a mixin, where Vue Router does not look for them

### 08 Full editor

- ✅ [08-01 With the simple editor turned off, open a recurring occurrence — the full editor opens read-only with an "Edit" menu in the header; choose a mode to start editing](nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor/08-01-with-the-simple-editor-turned-off-open-a-recurring-occurrence-the-full-edi/README.md)
- ✅ [08-02 With the simple editor turned off, open a non-recurring event — the full editor opens editable straight away](nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor/08-02-with-the-simple-editor-turned-off-open-a-non-recurring-event-the-full-edit/README.md)
- ✅ [08-03 In the popover, choose a mode, then click "More details" — the full editor opens already in that mode](nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor/08-03-in-the-popover-choose-a-mode-then-click-more-details-the-full-editor-opens/README.md)
- ✅ [08-04 In the popover's view mode, click "More details" on a recurring occurrence — the full editor opens read-only with the "Edit" menu](nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor/08-04-in-the-popover-s-view-mode-click-more-details-on-a-recurring-occurrence-th/README.md)
- ✅ [08-05 Open a recurring event via a direct link to the full editor — it opens read-only with the "Edit" menu](nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor/08-05-open-a-recurring-event-via-a-direct-link-to-the-full-editor-it-opens-read-/README.md)

### 09 Attendee view

- ✅ [09-01 As an attendee of a recurring event, open a normal occurrence — a plain "Edit" button (entire series), no menu](nextcloud-calendar/feat-edit-scope-before-editing/09-attendee-view/09-01-as-an-attendee-of-a-recurring-event-open-a-normal-occurrence-a-plain-edit-/README.md)
- ✅ [09-02 As an attendee, open an exception — a plain "Edit" button (this occurrence), no menu](nextcloud-calendar/feat-edit-scope-before-editing/09-attendee-view/09-02-as-an-attendee-open-an-exception-a-plain-edit-button-this-occurrence-no-me/README.md)

## Beyond the checklist

Tests written while testing the branch. Where a bug comes from was judged by reading the code, not checked by running main.

### Bugs, probably new in the branch

Bugs that the branch probably introduced. Each test fails until its bug is fixed.

#### 02 Series moved to another time

- ❌ [Move a series with a changed occurrence to 3:00 PM in "entire series" — the changed occurrence stays, without asking](nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time/move-a-series-with-a-changed-occurrence-to-3-00-pm-in-entire-series-the-changed-/README.md)
  - Moving a series to another time no longer moves its changed occurrences along, so saving asks to remove them

#### 04 Edit mode kept after Back

- ❌ [Choose "Edit this occurrence", press Back, open the same occurrence again — choosing a mode starts editing](nextcloud-calendar/feat-edit-scope-before-editing/bugs/04-edit-mode-kept-after-back/choose-edit-this-occurrence-press-back-open-the-same-occurrence-again-choosing-a/README.md)
  - After leaving the editor with Back, the chosen edit mode stays, so the same occurrence cannot be edited again

#### 05 Series change left after Duplicate

- ❌ [Rename the series in "entire series", duplicate it and discard the copy, then change Thursday — the series keeps its title](nextcloud-calendar/feat-edit-scope-before-editing/bugs/05-series-change-left-after-duplicate/rename-the-series-in-entire-series-duplicate-it-and-discard-the-copy-then-change/README.md)
  - A change made in "entire series" stays in the series when the editor is left without saving or discarding, and is saved with the next change

#### 06 Popover closes after moving an event

- ❌ [Change the time of a non-recurring event in the popover and click "Update" — the popover shows the event at its new time](nextcloud-calendar/feat-edit-scope-before-editing/bugs/06-popover-closes-after-moving-an-event/change-the-time-of-a-non-recurring-event-in-the-popover-and-click-update-the-pop/README.md)
  - After saving a new time, the popover closes instead of showing the event: it looks the event up by its old start

### Bugs, probably also on main

Bugs found while testing the branch that main probably has too. Each test fails until its bug is fixed.

#### 01 Series moved to another weekday

- ❌ [Move a weekly series from Wednesday to Thursday in "entire series" — it repeats on Thursdays](nextcloud-calendar/feat-edit-scope-before-editing/bugs/01-series-moved-to-another-weekday/move-a-weekly-series-from-wednesday-to-thursday-in-entire-series-it-repeats-on-t/README.md)
  - Moving a series to another weekday keeps its weekdays (BYDAY), so it still repeats on the old one

#### 02 Series moved to another time

- ❌ [Move a series with a deleted occurrence to 3:00 PM in "entire series" — the deleted occurrence stays deleted](nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time/move-a-series-with-a-deleted-occurrence-to-3-00-pm-in-entire-series-the-deleted-/README.md)
  - Moving a series to another time keeps its deleted occurrences (EXDATE) at the old time, so they come back
- ❌ [Move a series that ends on Friday to 3:00 PM in "entire series" — it still ends on Friday](nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time/move-a-series-that-ends-on-friday-to-3-00-pm-in-entire-series-it-still-ends-on-f/README.md)
  - Moving a series later keeps its end (UNTIL) at the old time, so its last occurrence is lost

#### 03 Split with deleted occurrences

- ❌ ["This and future" from Wednesday when Thursday was deleted — Thursday stays deleted](nextcloud-calendar/feat-edit-scope-before-editing/bugs/03-split-with-deleted-occurrences/this-and-future-from-wednesday-when-thursday-was-deleted-thursday-stays-deleted/README.md)
  - Splitting a series drops its deleted occurrences from the new series, so they come back
- ❌ ["This and future" from Wednesday when Monday was deleted — the new series still ends on Friday](nextcloud-calendar/feat-edit-scope-before-editing/bugs/03-split-with-deleted-occurrences/this-and-future-from-wednesday-when-monday-was-deleted-the-new-series-still-ends/README.md)
  - Splitting a series with a count leaves out deleted occurrences when counting, so the new series gets one more

#### More cases › 03 Auto-save and shortcuts

- ❌ [In the full editor, edit an occurrence, then press the browser's Back button — the changes are saved](nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts/in-the-full-editor-edit-an-occurrence-then-press-the-browser-s-back-button-the-c/README.md)
  - Saving on leaving the editor never runs: its route guards are in a mixin, where Vue Router does not look for them

### More cases

More cases beyond the checklist, from ideas.md: they check what should work.

#### 01 Entire series

- ✅ [Change the time of a series without changed occurrences in "entire series" — every occurrence moves, without any warning](nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series/change-the-time-of-a-series-without-changed-occurrences-in-entire-series-every-o/README.md)
- ✅ [Extend a series with a changed occurrence from 5 to 7 occurrences in "entire series" — no "Remove modified occurrences?"; the changed occurrence stays](nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series/extend-a-series-with-a-changed-occurrence-from-5-to-7-occurrences-in-entire-seri/README.md)
- ✅ ["Cancel" in "Remove modified occurrences?", then click outside the popover — "Discard changes?" appears; discarding saves nothing](nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series/cancel-in-remove-modified-occurrences-then-click-outside-the-popover-discard-cha/README.md)
- ✅ [Open a changed occurrence and choose "entire series" — the editor shows the series' title and the first occurrence's date and time](nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series/open-a-changed-occurrence-and-choose-entire-series-the-editor-shows-the-series-t/README.md)
- ✅ [Open a changed occurrence, choose "entire series" and another calendar — the whole series moves, with the changed occurrence](nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series/open-a-changed-occurrence-choose-entire-series-and-another-calendar-the-whole-se/README.md)
- ✅ [Delete Monday, the first occurrence, then rename the series from Tuesday in "entire series" — every remaining day gets the new title](nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series/delete-monday-the-first-occurrence-then-rename-the-series-from-tuesday-in-entire/README.md)

#### 02 Delete

- ✅ ["Delete this and future" from Wednesday when Thursday's occurrence was changed — the changed occurrence goes too](nextcloud-calendar/feat-edit-scope-before-editing/ideas/02-delete/delete-this-and-future-from-wednesday-when-thursday-s-occurrence-was-changed-the/README.md)
- ✅ [Click "Actions" on the first occurrence — it offers "Delete this occurrence" and "Delete entire series" only](nextcloud-calendar/feat-edit-scope-before-editing/ideas/02-delete/click-actions-on-the-first-occurrence-it-offers-delete-this-occurrence-and-delet/README.md)
- ✅ [With Monday deleted, delete Tuesday, now the first occurrence, with "Delete this occurrence" — only Tuesday disappears](nextcloud-calendar/feat-edit-scope-before-editing/ideas/02-delete/with-monday-deleted-delete-tuesday-now-the-first-occurrence-with-delete-this-occ/README.md)
- ✅ [Delete the last remaining occurrence with "Delete this occurrence" — the event is deleted](nextcloud-calendar/feat-edit-scope-before-editing/ideas/02-delete/delete-the-last-remaining-occurrence-with-delete-this-occurrence-the-event-is-de/README.md)
- ✅ [Choose "this and future", change the title without saving, then delete "this occurrence" — only that occurrence is removed; the series is not split](nextcloud-calendar/feat-edit-scope-before-editing/ideas/02-delete/choose-this-and-future-change-the-title-without-saving-then-delete-this-occurren/README.md)

#### 03 Auto-save and shortcuts

- ✅ ["Cancel" in "Discard changes?" — the popover keeps editing, with the changes](nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts/cancel-in-discard-changes-the-popover-keeps-editing-with-the-changes/README.md)
- ✅ ["This and future": change the title and click "Update" — the popover closes without asking "Discard changes?"](nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts/this-and-future-change-the-title-and-click-update-the-popover-closes-without-ask/README.md)
- ✅ ["This occurrence": change the title, click "Update", then close the popover — no "Discard changes?"](nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts/this-occurrence-change-the-title-click-update-then-close-the-popover-no-discard-/README.md)
- ✅ ["Entire series": change the title, click "Update", then close the popover — no "Discard changes?"](nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts/entire-series-change-the-title-click-update-then-close-the-popover-no-discard-ch/README.md)

#### 04 Full editor

- ✅ [Choose "this and future" in the popover, click "More details", change the title and click "Update" — the series is split from that occurrence](nextcloud-calendar/feat-edit-scope-before-editing/ideas/04-full-editor/choose-this-and-future-in-the-popover-click-more-details-change-the-title-and-cl/README.md)
- ✅ [Choose "this occurrence" in the popover, click "More details", change the title and click "Update" — only that occurrence changes](nextcloud-calendar/feat-edit-scope-before-editing/ideas/04-full-editor/choose-this-occurrence-in-the-popover-click-more-details-change-the-title-and-cl/README.md)
- ✅ [Close the full editor with unsaved changes — "Discard changes?" appears; discarding saves nothing](nextcloud-calendar/feat-edit-scope-before-editing/ideas/04-full-editor/close-the-full-editor-with-unsaved-changes-discard-changes-appears-discarding-sa/README.md)

#### 05 Attendee view

- ✅ [As an attendee, accept from an occurrence — "Accept entire series" accepts the series](nextcloud-calendar/feat-edit-scope-before-editing/ideas/05-attendee-view/as-an-attendee-accept-from-an-occurrence-accept-entire-series-accepts-the-series/README.md)
- ✅ [As an attendee, accept from a changed occurrence — "Accept this occurrence" accepts only that one](nextcloud-calendar/feat-edit-scope-before-editing/ideas/05-attendee-view/as-an-attendee-accept-from-a-changed-occurrence-accept-this-occurrence-accepts-o/README.md)
- ✅ [As an attendee of a non-recurring event — a plain "Edit", and no hint while editing](nextcloud-calendar/feat-edit-scope-before-editing/ideas/05-attendee-view/as-an-attendee-of-a-non-recurring-event-a-plain-edit-and-no-hint-while-editing/README.md)
- ✅ [As an attendee, open an occurrence in the full editor — no "Edit" menu; it opens editing the entire series](nextcloud-calendar/feat-edit-scope-before-editing/ideas/05-attendee-view/as-an-attendee-open-an-occurrence-in-the-full-editor-no-edit-menu-it-opens-editi/README.md)

#### 06 General

- ✅ [All-day series: choose "this occurrence", change the title, save — only that day changes](nextcloud-calendar/feat-edit-scope-before-editing/ideas/06-general/all-day-series-choose-this-occurrence-change-the-title-save-only-that-day-change/README.md)
- ✅ [All-day series: choose "entire series", change the title, save — every day changes](nextcloud-calendar/feat-edit-scope-before-editing/ideas/06-general/all-day-series-choose-entire-series-change-the-title-save-every-day-changes/README.md)
- ✅ [Non-recurring event: change the time and the location, save — both are saved](nextcloud-calendar/feat-edit-scope-before-editing/ideas/06-general/non-recurring-event-change-the-time-and-the-location-save-both-are-saved/README.md)

### Exploratory sessions

Exploratory sessions: their stories show what was tried, and they check only what works.

#### 01 Drag and resize in the grid

- ✅ [Drag and resize occurrences of a recurring event, then rename the series](nextcloud-calendar/feat-edit-scope-before-editing/exploratory/01-drag-and-resize/drag-and-resize-occurrences-of-a-recurring-event-then-rename-the-series/README.md)

#### 02 Keyboard and closing

- ✅ [Close the popover with Escape while choosing a mode and while editing](nextcloud-calendar/feat-edit-scope-before-editing/exploratory/02-keyboard-and-closing/close-the-popover-with-escape-while-choosing-a-mode-and-while-editing/README.md)

#### 03 Dates in entire series

- ✅ [Create a weekly event, then move the series to another weekday](nextcloud-calendar/feat-edit-scope-before-editing/exploratory/03-dates-in-entire-series/create-a-weekly-event-then-move-the-series-to-another-weekday/README.md)

#### 04 Splitting a series

- ✅ ["This and future" on a series with a changed occurrence after the split](nextcloud-calendar/feat-edit-scope-before-editing/exploratory/04-splitting-a-series/this-and-future-on-a-series-with-a-changed-occurrence-after-the-split/README.md)
- ✅ ["This and future" on an all-day series](nextcloud-calendar/feat-edit-scope-before-editing/exploratory/04-splitting-a-series/this-and-future-on-an-all-day-series/README.md)
