[← All stories](../../../../../README.md)

# As an attendee of a non-recurring event — a plain "Edit", and no hint while editing

✅ **passed** · 5.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/05-attendee-view.spec.ts:78` · 05 Attendee view

## Steps

**Setup**

- *The client recognizes the user among the attendees by their email address*
- On the server, set my email address to user-080f3beb@example.com
- *An invitation from someone else*
- On the server, add "Client meeting": on Wed Dec 23, at 10:00–11:00, organizer "organizer@example.com", attendees ["user-080f3beb@example.com"]

*Open "Client meeting" — a plain "Edit" button, no menu*

**1. Open the week of Wed Dec 23**

**2. Click "Client meeting" in the grid**

- ✓ Popover has a plain "Edit" button, not a menu

*Click "Edit" — the popover is editing, without a hint which occurrences change*

**3. Click "Edit"**

- ✓ Popover has an "Update" button
- ✓ Popover shows no edit mode hint

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Client meeting" in the grid

![Click "Client meeting" in the grid](02.jpg)

### 3. Click "Edit"

![Click "Edit"](03.jpg)
