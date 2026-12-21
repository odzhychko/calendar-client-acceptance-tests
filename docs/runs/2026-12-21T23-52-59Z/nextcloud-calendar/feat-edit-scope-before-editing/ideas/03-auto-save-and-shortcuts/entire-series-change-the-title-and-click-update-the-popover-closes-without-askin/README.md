[← All stories](../../../../../README.md)

# "Entire series": change the title and click "Update" — the popover closes without asking "Discard changes?"

✅ **passed** · 6.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts.spec.ts:144` · 03 Auto-save and shortcuts

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

**3. Set the title to "Daily sync"**

*Click "Update" — the popover closes without asking "Discard changes?"; every day is "Daily sync"*

**4. Click "Update"**

- ✓ "Discard changes?" does not ask
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Daily sync" 14:00–15:00; nothing else
- ✓ Server has one "Daily sync" as added, except: title "Daily sync"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the title to "Daily sync"

![Set the title to "Daily sync"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
