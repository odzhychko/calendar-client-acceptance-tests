[← All stories](../../../../../README.md)

# Change the time of a series without changed occurrences in "entire series" — every occurrence moves, without any warning

✅ **passed** · 4.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series.spec.ts:6` · 01 Entire series

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

**3. Set the start time to 15:00**

*Click "Update" — it saves without any warning, the popover closes; every "Team sync" moves to 3:00 PM, Monday included*

**4. Click "Update"**

- ✓ "Remove modified occurrences?" does not ask
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 15:00–16:00; nothing else
- ✓ Server has one "Team sync" as added, except: at 15:00–16:00

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the start time to 15:00

![Set the start time to 15:00](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
