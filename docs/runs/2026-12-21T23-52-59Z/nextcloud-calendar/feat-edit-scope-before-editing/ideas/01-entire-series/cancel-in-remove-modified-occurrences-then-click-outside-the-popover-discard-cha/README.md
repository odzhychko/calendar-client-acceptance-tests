[← All stories](../../../../../README.md)

# "Cancel" in "Remove modified occurrences?", then click outside the popover — "Discard changes?" appears; discarding saves nothing

✅ **passed** · 10.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series.spec.ts:71` · 01 Entire series

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Thu Dec 24 (at 16:00–17:00, title "Team sync (moved)"))

**1. Open the week of Mon Dec 21**

**2. Click "Team sync" on Mon Dec 21 and choose "Edit entire series"**

**3. End the recurrence after 2 times**

*Click "Update", then "Cancel" in "Remove modified occurrences?" — the popover keeps editing*

**4. Click "Update"**

**5. Click "Cancel" in "Remove modified occurrences?"**

- ✓ Popover has an "Update" button

*Click outside the popover — "Discard changes?" appears*

**6. Click outside the popover**

- ✓ "Discard changes?" asks

*Click "Discard" — the popover closes; Thursday's "Team sync (moved)" and the other four days are unchanged*

**7. Click "Discard" in "Discard changes?"**

- ✓ Popover is closed
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Thu Dec 24 "Team sync (moved)" 16:00–17:00; nothing else
- ✓ Server has one "Team sync" as added

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Team sync" on Mon Dec 21 and choose "Edit entire series"

![Click "Team sync" on Mon Dec 21 and choose "Edit entire series"](02.jpg)

### 3. End the recurrence after 2 times

![End the recurrence after 2 times](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)

### 5. Click "Cancel" in "Remove modified occurrences?"

![Click "Cancel" in "Remove modified occurrences?"](05.jpg)

### 6. Click outside the popover

![Click outside the popover](06.jpg)

### 7. Click "Discard" in "Discard changes?"

![Click "Discard" in "Discard changes?"](07.jpg)
