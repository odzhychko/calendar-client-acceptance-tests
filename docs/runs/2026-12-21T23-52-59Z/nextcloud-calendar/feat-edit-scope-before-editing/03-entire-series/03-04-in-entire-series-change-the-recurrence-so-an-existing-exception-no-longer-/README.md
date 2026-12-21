[← All stories](../../../../README.md)

# 03-04 In "entire series", change the recurrence so an existing exception no longer fits — "Remove modified occurrences?" appears; Cancel keeps the editor open with nothing saved; Save removes the exception

✅ **passed** · 7.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series.spec.ts:103` · 03 Entire series

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Thu Dec 24 (at 16:00–17:00, title "Team sync (moved)"))

*Open Monday's "Team sync", the first occurrence, and choose "Edit entire series"*

**1. Open the week of Mon Dec 21**

**2. Click "Team sync" on Mon Dec 21 and choose "Edit entire series"**

*Let the recurrence end after 2 occurrences — Thursday's modified occurrence no longer fits*

**3. End the recurrence after 2 times**

- ✓ Popover shows the recurrence "2 times"

*Click "Update" — "Remove modified occurrences?" appears*

**4. Click "Update"**

- ✓ "Remove modified occurrences?" asks about 1 occurrence

*Click "Cancel" — the editor stays open with the changes, nothing is saved*

**5. Click "Cancel" in "Remove modified occurrences?"**

- ✓ Popover has an "Update" button
- ✓ Popover shows the recurrence "2 times"
- ✓ Server has one "Team sync" as added

*Click "Update" again and confirm with "Save" — the popover closes*

**6. Click "Update"**

**7. Click "Save" in "Remove modified occurrences?"**

- ✓ Popover is closed
- *"Team sync" is left on Monday and Tuesday; Thursday's "Team sync (moved)" is gone*
- ✓ User sees the week: Mon Dec 21–Tue Dec 22 "Team sync" 14:00–15:00; nothing else
- ✓ Server has one "Team sync" as added, except: daily Mon Dec 21–Tue Dec 22, changed ()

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

### 6. Click "Update"

![Click "Update"](06.jpg)

### 7. Click "Save" in "Remove modified occurrences?"

![Click "Save" in "Remove modified occurrences?"](07.jpg)
