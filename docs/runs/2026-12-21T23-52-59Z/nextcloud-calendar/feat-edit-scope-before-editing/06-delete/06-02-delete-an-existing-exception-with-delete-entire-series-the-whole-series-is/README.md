[← All stories](../../../../README.md)

# 06-02 Delete an existing exception with "Delete entire series" — the whole series is deleted

✅ **passed** · 6.5s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/06-delete.spec.ts:28` · 06 Delete

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Wed Dec 23 (at 16:00–17:00, title "Team sync (moved)"))
- *An unrelated event, which must stay*
- On the server, add "Lunch": on Tue Dec 22, at 12:00–13:00

*Open Wednesday's "Team sync (moved)" and click "Actions" — it offers "Delete this occurrence" and "Delete entire series"*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync (moved)" in the grid**

**3. Open the "Actions" menu**

- ✓ Popover offers "Delete this occurrence", "Delete entire series"

*Click "Delete entire series" — every "Team sync" disappears, "Lunch" stays*

**4. Choose "Delete entire series" in the "Actions" menu**

- ✓ Popover is closed
- ✓ User sees the week: Tue Dec 22 "Lunch" 12:00–13:00; nothing else
- ✓ Server has no "Team sync"
- ✓ Server has one "Lunch" as added

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync (moved)" in the grid

![Click "Team sync (moved)" in the grid](02.jpg)

### 3. Open the "Actions" menu

![Open the "Actions" menu](03.jpg)

### 4. Choose "Delete entire series" in the "Actions" menu

![Choose "Delete entire series" in the "Actions" menu](04.jpg)
