[← All stories](../../../../README.md)

# 08-02 With the simple editor turned off, open a non-recurring event — the full editor opens editable straight away

✅ **passed** · 6.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor.spec.ts:56` · 08 Full editor

## Steps

**Setup**

- On the server, add "Lunch": on Mon Dec 21, at 12:00–13:00

*Calendar settings → "Simple event editor" off*

**1. Turn off the simple editor in the settings**

*Open "Lunch" on Monday — the full editor opens editable, without "Edit" or a mode hint*

**2. Open the week of Mon Dec 21**

**3. Click "Lunch" in the grid, opening the full editor**

- ✓ Full editor shows the title "Lunch"
- ✓ Full editor is editing
- ✓ Full editor has no "Edit" menu
- ✓ Full editor shows no edit mode hint

*Change the title to "Team lunch" and click "Update" — the editor closes, the grid shows the new title*

**4. Set the title to "Team lunch"**

**5. Click "Update"**

- ✓ User sees the week: Mon Dec 21 "Team lunch" 12:00–13:00; nothing else
- ✓ Server has no "Lunch"
- ✓ Server has one "Team lunch" as added, except: title "Team lunch"

## Screenshots

### 1. Turn off the simple editor in the settings

![Turn off the simple editor in the settings](01.jpg)

### 2. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](02.jpg)

### 3. Click "Lunch" in the grid, opening the full editor

![Click "Lunch" in the grid, opening the full editor](03.jpg)

### 4. Set the title to "Team lunch"

![Set the title to "Team lunch"](04.jpg)

### 5. Click "Update"

![Click "Update"](05.jpg)
