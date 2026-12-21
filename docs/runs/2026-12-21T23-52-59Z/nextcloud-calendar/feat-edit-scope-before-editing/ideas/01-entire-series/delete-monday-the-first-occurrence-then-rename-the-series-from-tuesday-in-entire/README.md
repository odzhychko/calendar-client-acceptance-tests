[← All stories](../../../../../README.md)

# Delete Monday, the first occurrence, then rename the series from Tuesday in "entire series" — every remaining day gets the new title

✅ **passed** · 6.7s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series.spec.ts:190` · 01 Entire series

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Monday's "Team sync", the first occurrence, and click "Actions" › "Delete this occurrence" — Monday disappears*

**1. Open the week of Mon Dec 21**

**2. Click "Team sync" on Mon Dec 21 in the grid**

**3. Delete with "Delete this occurrence" in the "Actions" menu**

- ✓ Popover is closed
- ✓ User sees the week: Tue Dec 22–Fri Dec 25 "Team sync" 14:00–15:00; nothing else

*Open Tuesday's "Team sync", now the first occurrence, and click "Edit" — the menu offers "this occurrence" and "entire series" only*

**4. Click "Team sync" on Tue Dec 22 in the grid**

**5. Open the "Edit" menu**

- ✓ Popover offers "Edit this occurrence", "Edit entire series"

**6. Click "Edit" and choose "Edit entire series"**

- ✓ Popover shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."

**7. Set the title to "Daily sync"**

*Click "Update" — the popover closes; Tuesday to Friday are "Daily sync"; Monday stays deleted*

**8. Click "Update"**

- ✓ User sees the week: Tue Dec 22–Fri Dec 25 "Daily sync" 14:00–15:00; nothing else
- *The series got the new title and still starts on Monday, which stays deleted*
- ✓ Server has one "Daily sync" as added, except: title "Daily sync", deleted [Mon Dec 21]

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Team sync" on Mon Dec 21 in the grid

![Click "Team sync" on Mon Dec 21 in the grid](02.jpg)

### 3. Delete with "Delete this occurrence" in the "Actions" menu

![Delete with "Delete this occurrence" in the "Actions" menu](03.jpg)

### 4. Click "Team sync" on Tue Dec 22 in the grid

![Click "Team sync" on Tue Dec 22 in the grid](04.jpg)

### 5. Open the "Edit" menu

![Open the "Edit" menu](05.jpg)

### 6. Click "Edit" and choose "Edit entire series"

![Click "Edit" and choose "Edit entire series"](06.jpg)

### 7. Set the title to "Daily sync"

![Set the title to "Daily sync"](07.jpg)

### 8. Click "Update"

![Click "Update"](08.jpg)
