[← All stories](../../../../README.md)

# 06-05 Choose "entire series", change the title without saving, then delete "this occurrence" — the occurrence is removed and the title change is not saved

✅ **passed** · 6.5s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/06-delete.spec.ts:167` · 06 Delete

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Wednesday's "Team sync", choose "Edit entire series" and change the title to "Daily sync" without saving*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

- ✓ Popover shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."

**3. Set the title to "Daily sync"**

*Click "Actions" → "Delete this occurrence" — Wednesday's disappears without asking to discard changes; the other days are still "Team sync"*

**4. Delete with "Delete this occurrence" in the "Actions" menu**

- ✓ Popover is closed
- ✓ "Discard changes?" does not ask
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 nothing; nothing else
- ✓ Server has no "Daily sync"
- ✓ Server has one "Team sync" as added, except: deleted [Wed Dec 23 14:00]

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the title to "Daily sync"

![Set the title to "Daily sync"](03.jpg)

### 4. Delete with "Delete this occurrence" in the "Actions" menu

![Delete with "Delete this occurrence" in the "Actions" menu](04.jpg)
