[← All stories](../../../../README.md)

# 04-04 Re-open an existing exception with "this occurrence", edit it again, save — just that exception updates

✅ **passed** · 6.5s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence.spec.ts:112` · 04 This occurrence

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Wed Dec 23 (at 16:00–17:00, title "Team sync (moved)"))

**1. Open the week of Wed Dec 23**

**2. Click "Team sync (moved)" on Wed Dec 23 and choose "Edit this occurrence"**

- ✓ Popover shows the title "Team sync (moved)"

*Change the title to "Team sync with Anna" and click "Update" — the popover closes*

**3. Set the title to "Team sync with Anna"**

**4. Click "Update"**

- *Wednesday shows "Team sync with Anna", still at 4:00 PM; the other days "Team sync"*
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 "Team sync with Anna" 16:00–17:00; nothing else
- ✓ Server has one "Team sync" as added, except: changed (Wed Dec 23 (title "Team sync with Anna", on Wed Dec 23, at 16:00–17:00))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync (moved)" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync (moved)" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Set the title to "Team sync with Anna"

![Set the title to "Team sync with Anna"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
