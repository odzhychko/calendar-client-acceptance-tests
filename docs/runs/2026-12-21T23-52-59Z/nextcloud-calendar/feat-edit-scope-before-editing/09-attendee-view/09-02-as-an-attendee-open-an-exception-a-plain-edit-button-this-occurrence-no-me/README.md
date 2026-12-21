[← All stories](../../../../README.md)

# 09-02 As an attendee, open an exception — a plain "Edit" button (this occurrence), no menu

✅ **passed** · 5.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/09-attendee-view.spec.ts:30` · 09 Attendee view

## Steps

**Setup**

- *The client recognizes the user among the attendees by their email address*
- On the server, set my email address to user-3e4005df@example.com
- *An invitation from someone else*
- On the server, add "Project review": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Wed Dec 23 (at 16:00–17:00, title "Project review (moved)")), organizer "organizer@example.com", attendees ["user-3e4005df@example.com"]

*Open Wednesday's "Project review (moved)" — a plain "Edit" button, no menu*

**1. Open the week of Wed Dec 23**

**2. Click "Project review (moved)" in the grid**

- ✓ Popover has a plain "Edit" button, not a menu

*Click "Edit" — the changes apply to this occurrence only*

**3. Click "Edit"**

- ✓ Popover shows the hint "Changes apply to this occurrence only"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Project review (moved)" in the grid

![Click "Project review (moved)" in the grid](02.jpg)

### 3. Click "Edit"

![Click "Edit"](03.jpg)
