[← All stories](../../../../README.md)

# 08-03 In the popover, choose a mode, then click "More details" — the full editor opens already in that mode

✅ **passed** · 7.7s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor.spec.ts:86` · 08 Full editor

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

- ✓ Popover shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."

*Click "More details" — the full editor opens editable, in "entire series"*

**3. Click "More details"**

- ✓ Full editor shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."
- ✓ Full editor shows the title "Team sync"
- ✓ Full editor has no "Edit" menu

*Set the location "Room 2" and click "Update" — the editor closes*

**4. Set the location to "Room 2"**

**5. Click "Update"**

*Open Thursday's "Team sync" — it is in "Room 2" too*

**6. Click "Team sync" on Thu Dec 24 in the grid**

- ✓ Popover shows the location "Room 2"
- ✓ Server has one "Team sync" as added, except: location "Room 2"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Click "More details"

![Click "More details"](03.jpg)

### 4. Set the location to "Room 2"

![Set the location to "Room 2"](04.jpg)

### 5. Click "Update"

![Click "Update"](05.jpg)

### 6. Click "Team sync" on Thu Dec 24 in the grid

![Click "Team sync" on Thu Dec 24 in the grid](06.jpg)
