[← All stories](../../../../README.md)

# 03-03 In "entire series", change the time, save — the whole series moves, past occurrences included, without any warning; an existing exception keeps its own time and title

✅ **passed** · 6.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series.spec.ts:55` · 03 Entire series

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Thu Dec 24 (at 16:00–17:00, title "Team sync (moved)"))

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

**3. Set the start time to 10:00**

- ✓ Popover shows the start time 10:00

*Click "Update" — it saves without any warning: the popover closes as the occurrence it was opened on (Wednesday at 14:00) moved; a warning would keep it open*

**4. Click "Update"**

- ✓ "Remove modified occurrences?" does not ask
- *"Team sync" is at 10:00 every day, Monday included; Thursday's "Team sync (moved)" keeps 4:00 PM*
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 10:00–11:00; Thu Dec 24 "Team sync (moved)" 16:00–17:00; nothing else
- *Thursday's changed occurrence now replaces the occurrence at 10:00*
- ✓ Server has one "Team sync" as added, except: at 10:00–11:00, changed (Thu Dec 24 (title "Team sync (moved)", on Thu Dec 24, at 16:00–17:00))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the start time to 10:00

![Set the start time to 10:00](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
