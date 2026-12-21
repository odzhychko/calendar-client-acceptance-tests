[← All stories](../../../../../README.md)

# Choose "this and future", change the title without saving, then delete "this occurrence" — only that occurrence is removed; the series is not split

✅ **passed** · 6.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/02-delete.spec.ts:110` · 02 Delete

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Wednesday's "Team sync", choose "Edit this and future occurrences" and change the title to "Team sync (new)" without saving*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"**

**3. Set the title to "Team sync (new)"**

*Click "Actions" → "Delete this occurrence" — Wednesday's disappears without asking; the other days are still "Team sync"*

**4. Delete with "Delete this occurrence" in the "Actions" menu**

- ✓ Popover is closed
- ✓ "Discard changes?" does not ask
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 nothing; nothing else
- ✓ Server has no "Team sync (new)"
- ✓ Server has one "Team sync" as added, except: deleted [Wed Dec 23]

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"

![Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"](02.jpg)

### 3. Set the title to "Team sync (new)"

![Set the title to "Team sync (new)"](03.jpg)

### 4. Delete with "Delete this occurrence" in the "Actions" menu

![Delete with "Delete this occurrence" in the "Actions" menu](04.jpg)
