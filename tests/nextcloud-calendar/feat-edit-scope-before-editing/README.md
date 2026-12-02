# feat/edit-scope-before-editing

Tests for the [nextcloud/calendar](https://github.com/nextcloud/calendar/tree/feat/edit-scope-before-editing) PR
"choose the recurrence edit mode before editing". One spec per section of the PR's **Testing** checklist,
one test per item; items not automated yet are `test.fixme`. Sections (`01`) and cases (`01-02`) are
numbered in checklist order; spec files and test titles carry the same numbers.

Beyond the checklist: [`exploratory/`](exploratory/) holds exploratory sessions (their stories show
what was tried, their specs list the findings), [`bugs/`](bugs/) one failing test per bug found,
[`ideas/`](ideas/) automated cases from [`ideas.md`](../../../ideas.md).

PR description:

---

## Context

Follow-up to #7600. Users currently edit a recurring event first and only choose "this occurrence", "this and future" or "entire series" when saving. By then the edits can contradict the chosen scope, so #7600 needed several gates:

- Date and time changes were discarded, with a warning, when saving "entire series" from a later occurrence.
- Recurrence rule changes forced "this and future".
- "Entire series" was blocked from exceptions; "this occurrence" and "this and future" were blocked on the first occurrence.

Auto-save on leaving the editor also saved with an implied "this occurrence" scope. Depending on the event, that silently created an exception, split the series, or dropped the edits.

## Approach

The user picks the **edit mode before editing**, similar to Outlook. Each mode loads the component it applies to, and saving does one thing per mode:

| Mode | Edits | On save |
|---|---|---|
| This occurrence | the occurrence | creates or updates the exception |
| This and future | the occurrence | splits the series |
| Entire series | the series' base component itself | updates the series |

- **Where users choose:** the popover's "Edit" button becomes a menu when more than one mode applies. In the full editor, recurring events open read-only with an "Edit" menu in the header. Non-recurring events, attendees and new events have a single mode, which is chosen automatically. The mode can't change until the editor closes. A hint above the title shows the active mode.
- **Entire series** edits the base component directly, so date and time changes are real changes. calendar-js moves existing exceptions with the series. If a recurrence rule change would leave exceptions that no longer fit, the user confirms before they are removed.
- **Allowed modes** come from one helper, `getAllowedEditModes`. "This occurrence" is now allowed on the first occurrence, and "entire series" from an exception. Changing the calendar is only possible in "entire series".
- **Delete** still asks for its scope when clicked, but uses the same rules as editing. Pending edits are discarded before deleting.
- **Removed:** the save-time scope menu (`SaveButtons.vue`), `requiresFutureUpdate`, `canUpdate`, the store's scope gates, the date-discard warning and `RepeatExceptionWarning.vue`.
- **Fixed along the way:** navigating from one event to another while editing never saved, because `isLoading` was set before `save()` ran.

**Alternatives considered:** keeping save-time selection with more gates (the current problem), and asking on the first change (child components write to the store directly, and "entire series" swaps the edited component mid-edit).

**Left out, for follow-ups:**
- Passing series changes on to exceptions that didn't override the changed field.
- Keeping exceptions after a "this and future" split.
- A nicer read-only presentation in the full editor.

## Testing

**Setup:** in a writable calendar, create one non-recurring event and one recurring event (e.g. weekly, 5+ occurrences). For the exception tests, also edit one occurrence with "Edit this occurrence" and change its time, so it's visibly different.

### 01 Non-recurring events
- [ ] 01-01 Create a new event and save it — it appears correctly on the grid.
- [ ] 01-02 Open an existing non-recurring event — the popover shows a plain **"Edit"** button (no menu); edit the title, time or location and save — it updates correctly.
- [ ] 01-03 Move a non-recurring event to a different calendar — it moves without duplicating.
- [ ] 01-04 Delete a non-recurring event — the single event disappears.

### 02 Choosing the edit mode
- [ ] 02-01 Open a middle occurrence — **"Edit"** is a menu with **"Edit this occurrence"**, **"Edit this and future occurrences"** and **"Edit entire series"**.
- [ ] 02-02 Open the **first** occurrence — the menu offers **"this occurrence"** and **"entire series"** only.
- [ ] 02-03 Open an **existing exception** — the menu offers **"this occurrence"** and **"entire series"** only.
- [ ] 02-04 After choosing a mode, a hint above the title shows it (e.g. "Changes apply to this occurrence only"). The mode can't be switched until you save or close the editor.
- [ ] 02-05 The save button is a single **"Update"** button; no scope menu appears when saving.

### 03 Entire series
- [ ] 03-01 Open a middle occurrence, choose **entire series**, change a non-date property (e.g. location), save — the change applies to the whole series.
- [ ] 03-02 Choose **entire series** — the editor shows the series' **first** occurrence date, and the hint says dates refer to the first occurrence.
- [ ] 03-03 In **entire series**, change the time, save — the whole series moves, past occurrences included, without any warning; an existing exception keeps its own time and title.
- [ ] 03-04 In **entire series**, change the recurrence so an existing exception no longer fits (e.g. end after 2 occurrences) — a **"Remove modified occurrences?"** confirmation appears; **Cancel** keeps the editor open with nothing saved; **Save** removes the exception.
- [ ] 03-05 Move the series to another calendar in **entire series** — the whole series moves, no duplicates left behind.
- [ ] 03-06 Open an existing exception, choose **entire series**, change the title, save — the series changes; the editor no longer refuses series changes from an exception.

### 04 This occurrence
- [ ] 04-01 Open a middle occurrence, choose **this occurrence**, change a property, save — only that occurrence changes.
- [ ] 04-02 Open the **first** occurrence, choose **this occurrence**, change the title, save — only the first occurrence changes; the series keeps its start date.
- [ ] 04-03 In **this occurrence**, the recurrence and calendar pickers are read-only.
- [ ] 04-04 Re-open an existing exception with **this occurrence**, edit it again, save — just that exception updates.

### 05 This and future
- [ ] 05-01 Open a middle occurrence, choose **this and future**, change a property, save — the original series ends before that date and a new series starts there with the change; both stay in the original calendar.
- [ ] 05-02 In **this and future**, the recurrence can be edited and the calendar picker is read-only.

### 06 Delete
- [ ] 06-01 Delete the **first** occurrence with **"Delete this occurrence"** — only that date disappears; the rest of the series remains.
- [ ] 06-02 Delete an **existing exception** with **"Delete entire series"** — the whole series is deleted.
- [ ] 06-03 Delete an existing exception with **"Delete this occurrence"** — only that occurrence is removed.
- [ ] 06-04 Delete a middle occurrence with **this occurrence**, **this and future** and **entire series** — each removes exactly that scope.
- [ ] 06-05 Choose **entire series**, change the title without saving, then delete **this occurrence** — the occurrence is removed and the title change is **not** saved.

### 07 Auto-save and shortcuts
- [ ] 07-01 Edit an occurrence in the popover (any mode), then click outside it — **"Discard changes?"** appears (unchanged behaviour).
- [ ] 07-02 Edit an occurrence in the popover (any mode), then press the browser's **Back** button — the changes are saved in the chosen mode, without asking again.
- [ ] 07-03 Open event A, then event B; edit B, then press the browser's **Back** button to return to A — B's changes are saved before A opens.
- [ ] 07-04 In a recurring event, **Ctrl+Enter** saves in the chosen mode.
- [ ] 07-05 After saving in the popover, it returns to view mode; click **"Edit"**, choose a mode (it can differ from before), edit, press **Back** — the changes are saved in the new mode.

### 08 Full editor
- [ ] 08-01 With the simple editor turned off, open a recurring occurrence — the full editor opens **read-only** with an **"Edit"** menu in the header; choose a mode to start editing.
- [ ] 08-02 With the simple editor turned off, open a non-recurring event — the full editor opens editable straight away.
- [ ] 08-03 In the popover, choose a mode, then click **"More details"** — the full editor opens already in that mode.
- [ ] 08-04 In the popover's **view** mode, click **"More details"** on a recurring occurrence — the full editor opens read-only with the **"Edit"** menu.
- [ ] 08-05 Open a recurring event via a direct link to the full editor — it opens read-only with the **"Edit"** menu.

### 09 Attendee view
- [ ] 09-01 As an attendee of a recurring event, open a normal occurrence — a plain **"Edit"** button (entire series), no menu.
- [ ] 09-02 As an attendee, open an exception — a plain **"Edit"** button (this occurrence), no menu.