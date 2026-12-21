[← All stories](../../../../../README.md)

# Close the full editor with unsaved changes — "Discard changes?" appears; discarding saves nothing

✅ **passed** · 7.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/04-full-editor.spec.ts:84` · 04 Full editor

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Calendar settings → "Simple event editor" off*

**1. Turn off the simple editor in the settings**

**2. Open the week of Wed Dec 23**

**3. Click "Team sync" on Wed Dec 23 in the grid, opening the full editor**

**4. Click "Edit" and choose "Edit this occurrence"**

**5. Set the title to "Team sync (remote)"**

*Click "×" in the top right corner — "Discard changes?" appears*

**6. Click "Close"**

- ✓ "Discard changes?" asks

*Click "Discard" — the editor closes; every day is still "Team sync"*

**7. Click "Discard" in "Discard changes?"**

- ✓ Full editor is closed
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; nothing else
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

### 6. Click "Close"

![Click "Close"](06.jpg)

### 7. Click "Discard" in "Discard changes?"

![Click "Discard" in "Discard changes?"](07.jpg)
