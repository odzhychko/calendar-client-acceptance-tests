[← All stories](../../../../README.md)

# 07-02 In a recurring event, Ctrl+Enter saves in the chosen mode

✅ **passed** · 6.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts.spec.ts:38` · 07 Auto-save and shortcuts

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"**

- ✓ Popover shows the hint "Changes apply to this occurrence only"

**3. Set the title to "Team sync (remote)"**

*Press Ctrl+Enter — the popover closes; Wednesday shows "Team sync (remote)", the other days "Team sync"*

**4. Press Ctrl+Enter to save**

- ✓ Popover is closed
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 "Team sync (remote)" 14:00–15:00; nothing else
- ✓ Server has one "Team sync" as added, except: changed (Wed Dec 23 14:00 (title "Team sync (remote)"))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Set the title to "Team sync (remote)"

![Set the title to "Team sync (remote)"](03.jpg)

### 4. Press Ctrl+Enter to save

![Press Ctrl+Enter to save](04.jpg)
