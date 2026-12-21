[← All stories](../../../../README.md)

# 03-01 Open a middle occurrence, choose "entire series", change a non-date property (e.g. location), save — the change applies to the whole series

✅ **passed** · 6.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series.spec.ts:6` · 03 Entire series

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

- ✓ Popover shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."

*Set the location "Room 1" and click "Update" — the popover closes*

**3. Set the location to "Room 1"**

**4. Click "Update"**

*Open Friday's "Team sync" — it has the location "Room 1"*

**5. Click "Team sync" on Fri Dec 25 in the grid**

- ✓ Popover shows the location "Room 1"
- ✓ Server has one "Team sync" as added, except: location "Room 1"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the location to "Room 1"

![Set the location to "Room 1"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)

### 5. Click "Team sync" on Fri Dec 25 in the grid

![Click "Team sync" on Fri Dec 25 in the grid](05.jpg)
