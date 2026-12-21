[← All stories](../../../../../README.md)

# Open a changed occurrence, choose "entire series" and another calendar — the whole series moves, with the changed occurrence

✅ **passed** · 8.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series.spec.ts:139` · 01 Entire series

## Steps

**Setup**

- On the server, add the calendar "Work"
- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Wed Dec 23 (at 16:00–17:00, title "Team sync (moved)"))

*Open Wednesday's "Team sync (moved)", choose "Edit entire series", choose the calendar "Work" and click "Update" — the popover closes; "Team sync" four times, "Team sync (moved)" once*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync (moved)" on Wed Dec 23 and choose "Edit entire series"**

**3. Choose the calendar "Work"**

**4. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 "Team sync (moved)" 16:00–17:00; nothing else

*Open "Team sync (moved)" again — it is in "Work"*

**5. Click "Team sync (moved)" in the grid**

- ✓ Popover shows the calendar "Work"
- ✓ Server has no "Team sync"
- ✓ Server has one "Team sync" in "Work": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Wed Dec 23 (title "Team sync (moved)", at 16:00–17:00))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync (moved)" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync (moved)" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Choose the calendar "Work"

![Choose the calendar "Work"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)

### 5. Click "Team sync (moved)" in the grid

![Click "Team sync (moved)" in the grid](05.jpg)
