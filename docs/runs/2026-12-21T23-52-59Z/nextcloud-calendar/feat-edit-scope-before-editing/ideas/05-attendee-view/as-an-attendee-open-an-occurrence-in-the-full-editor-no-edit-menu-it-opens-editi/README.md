[← All stories](../../../../../README.md)

# As an attendee, open an occurrence in the full editor — no "Edit" menu; it opens editing the entire series

✅ **passed** · 5.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/05-attendee-view.spec.ts:104` · 05 Attendee view

## Steps

**Setup**

- *The client recognizes the user among the attendees by their email address*
- On the server, set my email address to user-ee27face@example.com
- *An invitation from someone else*
- On the server, add "Project review": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, organizer "organizer@example.com", attendees ["user-ee27face@example.com"]

*Calendar settings → "Simple event editor" off*

**1. Turn off the simple editor in the settings**

*Open Wednesday's "Project review" — the full editor opens editing the entire series, without "Edit" in the header*

**2. Open the week of Wed Dec 23**

**3. Click "Project review" on Wed Dec 23 in the grid, opening the full editor**

- ✓ Full editor shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."
- ✓ Full editor is editing
- ✓ Full editor has no "Edit" menu

## Screenshots

### 1. Turn off the simple editor in the settings

![Turn off the simple editor in the settings](01.jpg)

### 2. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](02.jpg)

### 3. Click "Project review" on Wed Dec 23 in the grid, opening the full editor

![Click "Project review" on Wed Dec 23 in the grid, opening the full editor](03.jpg)
