[← All stories](../../../../../README.md)

# In the full editor, edit an occurrence, then press the browser's Back button — the editor closes and nothing is saved

✅ **passed** · 6.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts.spec.ts:50` · 03 Auto-save and shortcuts

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Calendar settings → "Simple event editor" off*

**1. Turn off the simple editor in the settings**

**2. Open the week of Wed Dec 23**

**3. Click "Team sync" on Wed Dec 23 in the grid, opening the full editor**

**4. Click "Edit" and choose "Edit this occurrence"**

**5. Set the title to "Team sync (remote)"**

*Press the browser's Back button — the editor closes; Wednesday still shows "Team sync"*

**6. Press the browser's Back button**

- ✓ Full editor is closed
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; nothing else
- ✓ Server has no "Team sync (remote)"
- ✓ Server has one "Team sync" as added

## Screenshots

### 1. Turn off the simple editor in the settings

![Turn off the simple editor in the settings](01.jpg)

### 2. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](02.jpg)

### 3. Click "Team sync" on Wed Dec 23 in the grid, opening the full editor

![Click "Team sync" on Wed Dec 23 in the grid, opening the full editor](03.jpg)

### 4. Click "Edit" and choose "Edit this occurrence"

![Click "Edit" and choose "Edit this occurrence"](04.jpg)

### 5. Set the title to "Team sync (remote)"

![Set the title to "Team sync (remote)"](05.jpg)

### 6. Press the browser's Back button

![Press the browser's Back button](06.jpg)
