[← All stories](../../../../../README.md)

# "This occurrence": change the title and click "Update" — the popover closes without asking "Discard changes?"

✅ **passed** · 6.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts.spec.ts:113` · 03 Auto-save and shortcuts

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"**

**3. Set the title to "Team sync (Wednesday)"**

*Click "Update" — the popover closes without asking "Discard changes?"; Wednesday shows "Team sync (Wednesday)"*

**4. Click "Update"**

- ✓ "Discard changes?" does not ask
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 "Team sync (Wednesday)" 14:00–15:00; nothing else
- ✓ Server has one "Team sync" as added, except: changed (Wed Dec 23 (title "Team sync (Wednesday)"))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Set the title to "Team sync (Wednesday)"

![Set the title to "Team sync (Wednesday)"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
