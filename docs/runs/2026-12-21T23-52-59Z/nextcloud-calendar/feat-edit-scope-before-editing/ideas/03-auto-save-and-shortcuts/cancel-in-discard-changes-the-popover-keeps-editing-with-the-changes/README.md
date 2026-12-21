[← All stories](../../../../../README.md)

# "Cancel" in "Discard changes?" — the popover keeps editing, with the changes

✅ **passed** · 7.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts.spec.ts:6` · 03 Auto-save and shortcuts

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Wednesday's "Team sync", choose "Edit this occurrence", change the title to "Team sync (remote)" and click outside the popover — "Discard changes?" appears*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"**

**3. Set the title to "Team sync (remote)"**

**4. Click outside the popover**

- ✓ "Discard changes?" asks

*Click "Cancel" — the popover is still editing, with the new title*

**5. Click "Cancel" in "Discard changes?"**

- ✓ "Discard changes?" does not ask
- ✓ Popover shows the title "Team sync (remote)"
- ✓ Popover has an "Update" button

*Click "Update" — the popover closes; Wednesday shows "Team sync (remote)"*

**6. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 "Team sync (remote)" 14:00–15:00; nothing else
- ✓ Server has one "Team sync" as added, except: changed (Wed Dec 23 14:00 (title "Team sync (remote)"))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Set the title to "Team sync (remote)"

![Set the title to "Team sync (remote)"](03.jpg)

### 4. Click outside the popover

![Click outside the popover](04.jpg)

### 5. Click "Cancel" in "Discard changes?"

![Click "Cancel" in "Discard changes?"](05.jpg)

### 6. Click "Update"

![Click "Update"](06.jpg)
