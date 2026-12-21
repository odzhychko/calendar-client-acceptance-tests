[← All stories](../../../../README.md)

# 04-01 Open a middle occurrence, choose "this occurrence", change a property, save — only that occurrence changes

✅ **passed** · 7.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence.spec.ts:6` · 04 This occurrence

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"**

- ✓ Popover shows the hint "Changes apply to this occurrence only"

*Set the location "Room 2" and click "Update" — the popover closes*

**3. Set the location to "Room 2"**

**4. Click "Update"**

*Open Wednesday's "Team sync" again — it has the location "Room 2"*

**5. Click "Team sync" on Wed Dec 23 in the grid**

- ✓ Popover shows the location "Room 2"

**6. Close the popover**

*Open Thursday's "Team sync" — it has no location*

**7. Click "Team sync" on Thu Dec 24 in the grid**

- *Loaded, so that the missing location is not just not shown yet*
- ✓ Popover has an "Edit" menu of edit modes
- ✓ Popover shows no location
- ✓ Server has one "Team sync" as added, except: changed (Wed Dec 23 14:00 (location "Room 2"))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Set the location to "Room 2"

![Set the location to "Room 2"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)

### 5. Click "Team sync" on Wed Dec 23 in the grid

![Click "Team sync" on Wed Dec 23 in the grid](05.jpg)

### 6. Close the popover

![Close the popover](06.jpg)

### 7. Click "Team sync" on Thu Dec 24 in the grid

![Click "Team sync" on Thu Dec 24 in the grid](07.jpg)
