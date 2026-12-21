[← All stories](../../../../../README.md)

# As an attendee, accept from a changed occurrence — "Accept this occurrence" accepts only that one

✅ **passed** · 6.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/05-attendee-view.spec.ts:39` · 05 Attendee view

## Steps

**Setup**

- *The client recognizes the user among the attendees by their email address*
- On the server, set my email address to user-13a9a7de@example.com
- *An invitation from someone else*
- On the server, add "Project review": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Wed Dec 23 (at 16:00–17:00, title "Project review (moved)")), organizer "organizer@example.com", attendees ["user-13a9a7de@example.com"]

*Open Wednesday's "Project review (moved)" and click "Accept this occurrence" — the popover closes*

**1. Open the week of Wed Dec 23**

**2. Click "Project review (moved)" in the grid**

- ✓ Popover offers "Accept this occurrence"

**3. Click "Accept"**

- ✓ Popover is closed

*Open Friday's "Project review" — not accepted yet: "Accept entire series"*

**4. Click "Project review" on Fri Dec 25 in the grid**

- ✓ Popover offers "Accept entire series"
- ✓ Server has one "Project review" as added, except: attendees including [email "user-13a9a7de@example.com", status "NEEDS-ACTION"], changed (Wed Dec 23 (attendees including [email "user-13a9a7de@example.com", status "ACCEPTED"]))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Project review (moved)" in the grid

![Click "Project review (moved)" in the grid](02.jpg)

### 3. Click "Accept"

![Click "Accept"](03.jpg)

### 4. Click "Project review" on Fri Dec 25 in the grid

![Click "Project review" on Fri Dec 25 in the grid](04.jpg)
