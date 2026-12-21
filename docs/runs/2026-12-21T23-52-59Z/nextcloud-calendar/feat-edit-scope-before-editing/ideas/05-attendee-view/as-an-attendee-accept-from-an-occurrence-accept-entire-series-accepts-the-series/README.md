[← All stories](../../../../../README.md)

# As an attendee, accept from an occurrence — "Accept entire series" accepts the series

✅ **passed** · 5.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/05-attendee-view.spec.ts:6` · 05 Attendee view

## Steps

**Setup**

- *The client recognizes the user among the attendees by their email address*
- On the server, set my email address to user-4b465b68@example.com
- *An invitation from someone else*
- On the server, add "Project review": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, organizer "organizer@example.com", attendees ["user-4b465b68@example.com"]

*Open Wednesday's "Project review" and click "Accept entire series" — the popover closes*

**1. Open the week of Wed Dec 23**

**2. Click "Project review" on Wed Dec 23 in the grid**

- ✓ Popover offers "Accept entire series"

**3. Click "Accept"**

- ✓ Popover is closed

*Open Friday's "Project review" — it is accepted: no "Accept" button*

**4. Click "Project review" on Fri Dec 25 in the grid**

- *Loaded, so that the missing button is not just not shown yet*
- ✓ Popover has a plain "Edit" button, not a menu
- ✓ Popover has no "Accept" button
- ✓ Server has one "Project review" as added, except: attendees including [email "user-4b465b68@example.com", status "ACCEPTED"]

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Project review" on Wed Dec 23 in the grid

![Click "Project review" on Wed Dec 23 in the grid](02.jpg)

### 3. Click "Accept"

![Click "Accept"](03.jpg)

### 4. Click "Project review" on Fri Dec 25 in the grid

![Click "Project review" on Fri Dec 25 in the grid](04.jpg)
