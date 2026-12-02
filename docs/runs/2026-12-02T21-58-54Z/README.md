# Test stories

Run 2026-12-02 21:58 UTC

- **Nextcloud server:** v35.0.3 (7764ef4927e5)
- **Nextcloud Calendar:** feat/edit-scope-before-editing (ref: refs/he)

✅ 34 passed · ❌ 4 failed · ⏭️ 0 not automated yet

## 01 Non-recurring events

- ✅ [01-01 Create a new event and save it — it appears correctly on the grid](nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events/01-01-create-a-new-event-and-save-it-it-appears-correctly-on-the-grid/README.md)
- ✅ [01-02 Open an existing non-recurring event — the popover shows a plain "Edit" button; edit the title and save — it updates correctly](nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events/01-02-open-an-existing-non-recurring-event-the-popover-shows-a-plain-edit-button/README.md)
- ✅ [01-03 Move a non-recurring event to a different calendar — it moves without duplicating](nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events/01-03-move-a-non-recurring-event-to-a-different-calendar-it-moves-without-duplic/README.md)
- ✅ [01-04 Delete a non-recurring event — the single event disappears](nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events/01-04-delete-a-non-recurring-event-the-single-event-disappears/README.md)

## 02 Choosing the edit mode

- ✅ [02-01 Open a middle occurrence — "Edit" is a menu with "this occurrence", "this and future occurrences" and "entire series"](nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode/02-01-open-a-middle-occurrence-edit-is-a-menu-with-this-occurrence-this-and-futu/README.md)
- ✅ [02-02 Open the first occurrence — the menu offers "this occurrence" and "entire series" only](nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode/02-02-open-the-first-occurrence-the-menu-offers-this-occurrence-and-entire-serie/README.md)
- ✅ [02-03 Open an existing exception — the menu offers "this occurrence" and "entire series" only](nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode/02-03-open-an-existing-exception-the-menu-offers-this-occurrence-and-entire-seri/README.md)
- ✅ [02-04 After choosing a mode, a hint above the title shows it; the mode can't be switched until saving or closing the editor](nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode/02-04-after-choosing-a-mode-a-hint-above-the-title-shows-it-the-mode-can-t-be-sw/README.md)
- ✅ [02-05 The save button is a single "Update" button; no scope menu appears when saving](nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode/02-05-the-save-button-is-a-single-update-button-no-scope-menu-appears-when-savin/README.md)

## 03 Entire series

- ✅ [03-01 Open a middle occurrence, choose "entire series", change a non-date property (e.g. location), save — the change applies to the whole series](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-01-open-a-middle-occurrence-choose-entire-series-change-a-non-date-property-e/README.md)
- ✅ [03-02 Choose "entire series" — the editor shows the series' first occurrence date, and the hint says dates refer to the first occurrence](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-02-choose-entire-series-the-editor-shows-the-series-first-occurrence-date-and/README.md)
- ❌ [03-03 In "entire series", change the time, save — the whole series moves, past occurrences included, without any warning; an existing exception keeps its own time and title](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-03-in-entire-series-change-the-time-save-the-whole-series-moves-past-occurren/README.md)
- ✅ [03-04 In "entire series", change the recurrence so an existing exception no longer fits — "Remove modified occurrences?" appears; Cancel keeps the editor open with nothing saved; Save removes the exception](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-04-in-entire-series-change-the-recurrence-so-an-existing-exception-no-longer-/README.md)
- ✅ [03-05 Move the series to another calendar in "entire series" — the whole series moves, no duplicates left behind](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-05-move-the-series-to-another-calendar-in-entire-series-the-whole-series-move/README.md)
- ✅ [03-06 Open an existing exception, choose "entire series", change the title, save — the series changes](nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series/03-06-open-an-existing-exception-choose-entire-series-change-the-title-save-the-/README.md)

## 04 This occurrence

- ✅ [04-01 Open a middle occurrence, choose "this occurrence", change a property, save — only that occurrence changes](nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence/04-01-open-a-middle-occurrence-choose-this-occurrence-change-a-property-save-onl/README.md)
- ✅ [04-02 Open the first occurrence, choose "this occurrence", change the title, save — only the first occurrence changes; the series keeps its start date](nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence/04-02-open-the-first-occurrence-choose-this-occurrence-change-the-title-save-onl/README.md)
- ✅ [04-03 In "this occurrence", the recurrence and calendar pickers are read-only](nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence/04-03-in-this-occurrence-the-recurrence-and-calendar-pickers-are-read-only/README.md)
- ✅ [04-04 Re-open an existing exception with "this occurrence", edit it again, save — just that exception updates](nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence/04-04-re-open-an-existing-exception-with-this-occurrence-edit-it-again-save-just/README.md)

## 05 This and future

- ✅ [05-01 Open a middle occurrence, choose "this and future", change a property, save — the original series ends before that date and a new series starts there with the change; both stay in the original calendar](nextcloud-calendar/feat-edit-scope-before-editing/05-this-and-future/05-01-open-a-middle-occurrence-choose-this-and-future-change-a-property-save-the/README.md)
- ✅ [05-02 In "this and future", the recurrence can be edited and the calendar picker is read-only](nextcloud-calendar/feat-edit-scope-before-editing/05-this-and-future/05-02-in-this-and-future-the-recurrence-can-be-edited-and-the-calendar-picker-is/README.md)

## 06 Delete

- ✅ [06-01 Delete the first occurrence with "Delete this occurrence" — only that date disappears; the rest of the series remains](nextcloud-calendar/feat-edit-scope-before-editing/06-delete/06-01-delete-the-first-occurrence-with-delete-this-occurrence-only-that-date-dis/README.md)
- ✅ [06-02 Delete an existing exception with "Delete entire series" — the whole series is deleted](nextcloud-calendar/feat-edit-scope-before-editing/06-delete/06-02-delete-an-existing-exception-with-delete-entire-series-the-whole-series-is/README.md)
- ✅ [06-03 Delete an existing exception with "Delete this occurrence" — only that occurrence is removed](nextcloud-calendar/feat-edit-scope-before-editing/06-delete/06-03-delete-an-existing-exception-with-delete-this-occurrence-only-that-occurre/README.md)
- ✅ [06-04 Delete a middle occurrence with "this occurrence", "this and future" and "entire series" — each removes exactly that scope](nextcloud-calendar/feat-edit-scope-before-editing/06-delete/06-04-delete-a-middle-occurrence-with-this-occurrence-this-and-future-and-entire/README.md)
- ✅ [06-05 Choose "entire series", change the title without saving, then delete "this occurrence" — the occurrence is removed and the title change is not saved](nextcloud-calendar/feat-edit-scope-before-editing/06-delete/06-05-choose-entire-series-change-the-title-without-saving-then-delete-this-occu/README.md)

## 07 Auto-save and shortcuts

- ✅ [07-01 Edit an occurrence in the popover (any mode), then click outside it — "Discard changes?" appears](nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts/07-01-edit-an-occurrence-in-the-popover-any-mode-then-click-outside-it-discard-c/README.md)
- ❌ [07-02 Edit an occurrence in the popover (any mode), then press the browser's Back button — the changes are saved in the chosen mode, without asking again](nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts/07-02-edit-an-occurrence-in-the-popover-any-mode-then-press-the-browser-s-back-b/README.md)
- ❌ [07-03 Open event A, then event B; edit B, then press Back to return to A — B's changes are saved before A opens](nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts/07-03-open-event-a-then-event-b-edit-b-then-press-back-to-return-to-a-b-s-change/README.md)
- ✅ [07-04 In a recurring event, Ctrl+Enter saves in the chosen mode](nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts/07-04-in-a-recurring-event-ctrl-enter-saves-in-the-chosen-mode/README.md)
- ❌ [07-05 After saving in the popover, it returns to view mode; choose a mode again (it can differ), edit, press Back — the changes are saved in the new mode](nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts/07-05-after-saving-in-the-popover-it-returns-to-view-mode-choose-a-mode-again-it/README.md)

## 08 Full editor

- ✅ [08-01 With the simple editor turned off, open a recurring occurrence — the full editor opens read-only with an "Edit" menu in the header; choose a mode to start editing](nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor/08-01-with-the-simple-editor-turned-off-open-a-recurring-occurrence-the-full-edi/README.md)
- ✅ [08-02 With the simple editor turned off, open a non-recurring event — the full editor opens editable straight away](nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor/08-02-with-the-simple-editor-turned-off-open-a-non-recurring-event-the-full-edit/README.md)
- ✅ [08-03 In the popover, choose a mode, then click "More details" — the full editor opens already in that mode](nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor/08-03-in-the-popover-choose-a-mode-then-click-more-details-the-full-editor-opens/README.md)
- ✅ [08-04 In the popover's view mode, click "More details" on a recurring occurrence — the full editor opens read-only with the "Edit" menu](nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor/08-04-in-the-popover-s-view-mode-click-more-details-on-a-recurring-occurrence-th/README.md)
- ✅ [08-05 Open a recurring event via a direct link to the full editor — it opens read-only with the "Edit" menu](nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor/08-05-open-a-recurring-event-via-a-direct-link-to-the-full-editor-it-opens-read-/README.md)

## 09 Attendee view

- ✅ [09-01 As an attendee of a recurring event, open a normal occurrence — a plain "Edit" button (entire series), no menu](nextcloud-calendar/feat-edit-scope-before-editing/09-attendee-view/09-01-as-an-attendee-of-a-recurring-event-open-a-normal-occurrence-a-plain-edit-/README.md)
- ✅ [09-02 As an attendee, open an exception — a plain "Edit" button (this occurrence), no menu](nextcloud-calendar/feat-edit-scope-before-editing/09-attendee-view/09-02-as-an-attendee-open-an-exception-a-plain-edit-button-this-occurrence-no-me/README.md)
