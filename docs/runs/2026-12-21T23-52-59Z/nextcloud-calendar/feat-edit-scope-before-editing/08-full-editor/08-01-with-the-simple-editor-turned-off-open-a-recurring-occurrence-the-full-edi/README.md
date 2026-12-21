[← All stories](../../../../README.md)

# 08-01 With the simple editor turned off, open a recurring occurrence — the full editor opens read-only with an "Edit" menu in the header; choose a mode to start editing

✅ **passed** · 6.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor.spec.ts:6` · 08 Full editor

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Calendar settings → "Simple event editor" off*

**1. Turn off the simple editor in the settings**

*Open Wednesday's "Team sync" — the full editor opens read-only, with "Edit" in the header*

**2. Open the week of Wed Dec 23**

**3. Click "Team sync" on Wed Dec 23 in the grid, opening the full editor**

- ✓ Full editor shows "Team sync"
- ✓ Full editor has an "Edit" menu of edit modes
- ✓ Full editor only shows the event

*Click "Edit" — it offers the three edit modes*

**4. Open the "Edit" menu**

- ✓ Full editor offers "Edit this occurrence", "Edit this and future occurrences", "Edit entire series"

*Click "Edit this occurrence" — the editor becomes editable and shows the mode*

**5. Click "Edit" and choose "Edit this occurrence"**

- ✓ Full editor shows the hint "Changes apply to this occurrence only"
- ✓ Full editor shows the title "Team sync"
- ✓ Full editor has no "Edit" menu

*Change the title to "Team sync (remote)" and click "Update" — the editor closes; Wednesday shows the new title, the other days "Team sync"*

**6. Set the title to "Team sync (remote)"**

**7. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 "Team sync (remote)" 14:00–15:00; nothing else
- ✓ Server has one "Team sync" as added, except: changed (Wed Dec 23 14:00 (title "Team sync (remote)"))

## Screenshots

### 1. Turn off the simple editor in the settings

![Turn off the simple editor in the settings](01.jpg)

### 2. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](02.jpg)

### 3. Click "Team sync" on Wed Dec 23 in the grid, opening the full editor

![Click "Team sync" on Wed Dec 23 in the grid, opening the full editor](03.jpg)

### 4. Open the "Edit" menu

![Open the "Edit" menu](04.jpg)

### 5. Click "Edit" and choose "Edit this occurrence"

![Click "Edit" and choose "Edit this occurrence"](05.jpg)

### 6. Set the title to "Team sync (remote)"

![Set the title to "Team sync (remote)"](06.jpg)

### 7. Click "Update"

![Click "Update"](07.jpg)
