[← All stories](../../../../README.md)

# 02-03 Open an existing exception — the menu offers "this occurrence" and "entire series" only

✅ **passed** · 5.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode.spec.ts:45` · 02 Choosing the edit mode

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Wed Dec 23 (at 16:00–17:00))

*Open Wednesday's "Team sync", moved to 4:00 PM*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 in the grid**

*Open the "Edit" menu — it offers "this occurrence" and "entire series" only*

**3. Open the "Edit" menu**

- ✓ Popover offers "Edit this occurrence", "Edit entire series"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 in the grid

![Click "Team sync" on Wed Dec 23 in the grid](02.jpg)

### 3. Open the "Edit" menu

![Open the "Edit" menu](03.jpg)
