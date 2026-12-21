[← All stories](../../../../README.md)

# 08-04 In the popover's view mode, click "More details" on a recurring occurrence — the full editor opens read-only with the "Edit" menu

✅ **passed** · 4.9s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor.spec.ts:120` · 08 Full editor

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 in the grid**

- ✓ Popover has an "Edit" menu of edit modes

*Click "More details" — the full editor opens read-only, with "Edit" in the header*

**3. Click "More details"**

- ✓ Full editor shows "Team sync"
- ✓ Full editor has an "Edit" menu of edit modes
- ✓ Full editor only shows the event
- ✓ Full editor shows no edit mode hint

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 in the grid

![Click "Team sync" on Wed Dec 23 in the grid](02.jpg)

### 3. Click "More details"

![Click "More details"](03.jpg)
