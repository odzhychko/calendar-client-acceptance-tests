[← All stories](../../../../README.md)

# 06-03 Delete an existing exception with "Delete this occurrence" — only that occurrence is removed

✅ **passed** · 8.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/06-delete.spec.ts:62` · 06 Delete

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Wed Dec 23 (at 16:00–17:00, title "Team sync (moved)"))

**1. Open the week of Wed Dec 23**

**2. Click "Team sync (moved)" in the grid**

*Click "Actions" → "Delete this occurrence" — the exception disappears from the grid*

**3. Delete with "Delete this occurrence" in the "Actions" menu**

- ✓ Popover is closed
- ✓ User does not see "Team sync (moved)"

*Reload the week — Wednesday has no "Team sync" at its original time either; the other days still do*

**4. Open the week of Wed Dec 23**

- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 nothing; nothing else
- ✓ Server has one "Team sync" as added, except: changed (), deleted [Wed Dec 23 14:00]

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync (moved)" in the grid

![Click "Team sync (moved)" in the grid](02.jpg)

### 3. Delete with "Delete this occurrence" in the "Actions" menu

![Delete with "Delete this occurrence" in the "Actions" menu](03.jpg)

### 4. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](04.jpg)
