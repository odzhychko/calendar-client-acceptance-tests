[← All stories](../../../../README.md)

# 03-05 Move the series to another calendar in "entire series" — the whole series moves, no duplicates left behind

✅ **passed** · 7.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series.spec.ts:151` · 03 Entire series

## Steps

**Setup**

- On the server, add the calendar "Work"
- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Thu Dec 24 (at 16:00–17:00))

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

*Choose the calendar "Work" and click "Update" — the popover closes; "Team sync" shows once a day*

**3. Choose the calendar "Work"**

**4. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Thu Dec 24 "Team sync" 16:00–17:00; nothing else

*Open Wednesday's "Team sync" again — it is in "Work"*

**5. Click "Team sync" on Wed Dec 23 in the grid**

- ✓ Popover shows the calendar "Work"
- ✓ Server has no "Team sync"
- ✓ Server has one "Team sync" in "Work": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Thu Dec 24 (at 16:00–17:00))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Choose the calendar "Work"

![Choose the calendar "Work"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)

### 5. Click "Team sync" on Wed Dec 23 in the grid

![Click "Team sync" on Wed Dec 23 in the grid](05.jpg)
