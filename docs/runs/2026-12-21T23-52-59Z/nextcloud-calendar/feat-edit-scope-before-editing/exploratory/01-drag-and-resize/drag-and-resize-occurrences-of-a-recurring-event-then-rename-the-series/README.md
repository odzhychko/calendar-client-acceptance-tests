[← All stories](../../../../../README.md)

# Drag and resize occurrences of a recurring event, then rename the series

✅ **passed** · 5.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/exploratory/01-drag-and-resize.spec.ts:12` · 01 Drag and resize in the grid

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Drag Wednesday's "Team sync" to Thursday 4:00 PM — it moves, without asking which occurrences to change*

**1. Open the week of Wed Dec 23**

**2. Drag "Team sync" on Wed Dec 23 to Thu Dec 24 at 16:00**

- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 nothing; Thu Dec 24 "Team sync" 14:00–15:00 and "Team sync" 16:00–17:00; nothing else

*Drag the lower edge of Tuesday's "Team sync" to 4:00 PM — it ends at 4:00 PM, without asking*

**3. Drag the lower edge of "Team sync" on Tue Dec 22 to 16:00**

- ✓ User sees "Team sync" on Tue Dec 22, 14:00–16:00

*Open Tuesday's "Team sync" and click "Edit" — like any changed occurrence, it offers "this occurrence" and "entire series" only*

**4. Click "Team sync" on Tue Dec 22 in the grid**

**5. Open the "Edit" menu**

- ✓ Popover offers "Edit this occurrence", "Edit entire series"

*Choose "Edit entire series", change the title to "Daily sync" and click "Update" — the popover closes*

**6. Choose "Edit entire series" in the "Edit" menu**

**7. Set the title to "Daily sync"**

**8. Click "Update"**

- *Monday, Thursday and Friday are "Daily sync"; the resized and the moved occurrence keep "Team sync"*
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Daily sync" 14:00–15:00; Tue Dec 22 "Team sync" 14:00–16:00; Wed Dec 23 nothing; Thu Dec 24 "Daily sync" 14:00–15:00 and "Team sync" 16:00–17:00; nothing else
- ✓ Server has one "Daily sync" as added, except: title "Daily sync", changed (Tue Dec 22 (title "Team sync", at 14:00–16:00), Wed Dec 23 (title "Team sync", on Thu Dec 24, at 16:00–17:00))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Drag "Team sync" on Wed Dec 23 to Thu Dec 24 at 16:00

![Drag "Team sync" on Wed Dec 23 to Thu Dec 24 at 16:00](02.jpg)

### 3. Drag the lower edge of "Team sync" on Tue Dec 22 to 16:00

![Drag the lower edge of "Team sync" on Tue Dec 22 to 16:00](03.jpg)

### 4. Click "Team sync" on Tue Dec 22 in the grid

![Click "Team sync" on Tue Dec 22 in the grid](04.jpg)

### 5. Open the "Edit" menu

![Open the "Edit" menu](05.jpg)

### 6. Choose "Edit entire series" in the "Edit" menu

![Choose "Edit entire series" in the "Edit" menu](06.jpg)

### 7. Set the title to "Daily sync"

![Set the title to "Daily sync"](07.jpg)

### 8. Click "Update"

![Click "Update"](08.jpg)
