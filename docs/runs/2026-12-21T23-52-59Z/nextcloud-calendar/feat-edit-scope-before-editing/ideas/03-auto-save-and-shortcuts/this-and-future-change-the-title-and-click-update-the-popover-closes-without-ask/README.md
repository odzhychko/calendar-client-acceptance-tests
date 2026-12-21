[← All stories](../../../../../README.md)

# "This and future": change the title and click "Update" — the popover closes without asking "Discard changes?"

✅ **passed** · 6.5s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts.spec.ts:79` · 03 Auto-save and shortcuts

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"**

**3. Set the title to "Team sync (new format)"**

*Click "Update" — the popover closes without asking "Discard changes?"; Wednesday to Friday show "Team sync (new format)"*

**4. Click "Update"**

- ✓ "Discard changes?" does not ask
- ✓ User sees the week: Mon Dec 21–Tue Dec 22 "Team sync" 14:00–15:00; Wed Dec 23–Fri Dec 25 "Team sync (new format)" 14:00–15:00; nothing else
- *Split: the new series starts on Wednesday*
- ✓ Server has one "Team sync (new format)": on Wed Dec 23, at 14:00, time zone Europe/Berlin

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"

![Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"](02.jpg)

### 3. Set the title to "Team sync (new format)"

![Set the title to "Team sync (new format)"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
