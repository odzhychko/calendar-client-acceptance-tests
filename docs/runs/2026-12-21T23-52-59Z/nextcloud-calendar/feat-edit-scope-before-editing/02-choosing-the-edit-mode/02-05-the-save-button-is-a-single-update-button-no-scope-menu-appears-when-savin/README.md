[← All stories](../../../../README.md)

# 02-05 The save button is a single "Update" button; no scope menu appears when saving

✅ **passed** · 6.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode.spec.ts:107` · 02 Choosing the edit mode

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"**

**3. Set the title to "Team sync with Anna"**

- ✓ Popover has a single "Update" button, not a menu

*Click "Update" — it saves right away and the popover closes, no scope menu appears*

**4. Click "Update"**

- ✓ No menu is open
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 "Team sync with Anna" 14:00–15:00; nothing else
- ✓ Server has one "Team sync" as added, except: changed (Wed Dec 23 (title "Team sync with Anna"))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Set the title to "Team sync with Anna"

![Set the title to "Team sync with Anna"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
