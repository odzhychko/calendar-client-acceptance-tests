[← All stories](../../../../README.md)

# 07-01 Edit an occurrence in the popover (any mode), then click outside it — "Discard changes?" appears

✅ **passed** · 6.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts.spec.ts:6` · 07 Auto-save and shortcuts

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"**

- ✓ Popover shows the hint "Changes apply to this occurrence only"

**3. Set the title to "Team sync (remote)"**

*Click outside the popover — "Discard changes?" appears*

**4. Click outside the popover**

- ✓ "Discard changes?" asks

*Click "Discard" — the popover closes and every day still shows "Team sync"*

**5. Click "Discard" in "Discard changes?"**

- ✓ Popover is closed
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; nothing else
- ✓ Server has no "Team sync (remote)"
- ✓ Server has one "Team sync" as added

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Set the title to "Team sync (remote)"

![Set the title to "Team sync (remote)"](03.jpg)

### 4. Click outside the popover

![Click outside the popover](04.jpg)

### 5. Click "Discard" in "Discard changes?"

![Click "Discard" in "Discard changes?"](05.jpg)
