[← All stories](../../../../../README.md)

# "Delete this and future" from Wednesday when Thursday's occurrence was changed — the changed occurrence goes too

✅ **passed** · 6.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/02-delete.spec.ts:6` · 02 Delete

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Thu Dec 24 (at 16:00–17:00, title "Team sync (moved)"))

*Thursday's is "Team sync (moved)" at 4:00 PM*

**1. Open the week of Wed Dec 23**

- ✓ User sees "Team sync (moved)" on Thu Dec 24, 16:00–17:00

**2. Click "Team sync" on Wed Dec 23 in the grid**

*Click "Actions" → "Delete this and future occurrences" — Wednesday to Friday disappear, "Team sync (moved)" included*

**3. Delete with "Delete this and future occurrences" in the "Actions" menu**

- ✓ Popover is closed
- ✓ User sees the week: Mon Dec 21–Tue Dec 22 "Team sync" 14:00–15:00; nothing else
- *The series now ends before Wednesday*
- ✓ Server has one "Team sync" as added, except: daily Mon Dec 21–Tue Dec 22, times undefined, changed ()

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 in the grid

![Click "Team sync" on Wed Dec 23 in the grid](02.jpg)

### 3. Delete with "Delete this and future occurrences" in the "Actions" menu

![Delete with "Delete this and future occurrences" in the "Actions" menu](03.jpg)
