[← All stories](../../../../../README.md)

# Rename the series in "entire series", duplicate it and discard the copy, then change Thursday — the series keeps its title

✅ **passed** · 6.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/05-series-change-left-after-duplicate.spec.ts:26` · 05 Series change left after Duplicate

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

**3. Set the title to "Team sync (renamed)"**

*Click "Actions" › "Duplicate" — the popover shows an unsaved copy, "Team sync (renamed)"*

**4. Choose "Duplicate" in the "Actions" menu**

- ✓ Popover has a "Save" button
- ✓ Popover shows the title "Team sync (renamed)"

*Click outside the popover and discard the copy — every day still shows "Team sync"*

**5. Click outside the popover**

**6. Click "Discard" in "Discard changes?"**

- ✓ Popover is closed
- ✓ User sees "Team sync" 5 times

**7. Click "Team sync" on Thu Dec 24 and choose "Edit this occurrence"**

**8. Set the location to "Room 2"**

*Click "Update" — the popover closes; only Thursday changes; every day is still called "Team sync"*

**9. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; nothing else
- *The series keeps its title; Thursday got the location*
- ✓ Server has one "Team sync" as added, except: changed (Thu Dec 24 (title "Team sync", location "Room 2"))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the title to "Team sync (renamed)"

![Set the title to "Team sync (renamed)"](03.jpg)

### 4. Choose "Duplicate" in the "Actions" menu

![Choose "Duplicate" in the "Actions" menu](04.jpg)

### 5. Click outside the popover

![Click outside the popover](05.jpg)

### 6. Click "Discard" in "Discard changes?"

![Click "Discard" in "Discard changes?"](06.jpg)

### 7. Click "Team sync" on Thu Dec 24 and choose "Edit this occurrence"

![Click "Team sync" on Thu Dec 24 and choose "Edit this occurrence"](07.jpg)

### 8. Set the location to "Room 2"

![Set the location to "Room 2"](08.jpg)

### 9. Click "Update"

![Click "Update"](09.jpg)
