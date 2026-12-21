[← All stories](../../../../README.md)

# 06-04 Delete a middle occurrence with "this occurrence", "this and future" and "entire series" — each removes exactly that scope

✅ **passed** · 8.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/06-delete.spec.ts:97` · 06 Delete

## Steps

**Setup**

- *Three series: one per scope, each at its own time*
- On the server, add "Review": daily Mon Dec 21–Fri Dec 25, at 09:00–10:00
- On the server, add "Planning": daily Mon Dec 21–Fri Dec 25, at 12:00–13:00
- On the server, add "Retro": daily Mon Dec 21–Fri Dec 25, at 16:00–17:00

*Open Wednesday's "Review", click "Actions" → "Delete this occurrence" — only Wednesday's disappears*

**1. Open the week of Wed Dec 23**

**2. Click "Review" on Wed Dec 23 in the grid**

**3. Delete with "Delete this occurrence" in the "Actions" menu**

- ✓ Popover is closed
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Review" 09:00–10:00 and "Planning" 12:00–13:00 and "Retro" 16:00–17:00; Wed Dec 23 "Planning" 12:00–13:00 and "Retro" 16:00–17:00; nothing else

*Open Wednesday's "Planning", click "Actions" → "Delete this and future occurrences" — Wednesday to Friday disappear*

**4. Click "Planning" on Wed Dec 23 in the grid**

**5. Delete with "Delete this and future occurrences" in the "Actions" menu**

- ✓ Popover is closed
- ✓ User sees the week: Mon Dec 21–Tue Dec 22 "Review" 09:00–10:00 and "Planning" 12:00–13:00 and "Retro" 16:00–17:00; Wed Dec 23 "Retro" 16:00–17:00; Thu Dec 24–Fri Dec 25 "Review" 09:00–10:00 and "Retro" 16:00–17:00; nothing else

*Open Wednesday's "Retro", click "Actions" → "Delete entire series" — every "Retro" disappears*

**6. Click "Retro" on Wed Dec 23 in the grid**

**7. Delete with "Delete entire series" in the "Actions" menu**

- ✓ Popover is closed
- ✓ User sees the week: Mon Dec 21–Tue Dec 22 "Review" 09:00–10:00 and "Planning" 12:00–13:00; Thu Dec 24–Fri Dec 25 "Review" 09:00–10:00; nothing else
- ✓ Server has one "Review" as added, except: deleted [Wed Dec 23 09:00]
- *Ends just before Wednesday's occurrence (the client stores UNTIL as Wednesday 11:59:59), as the grid shows*
- ✓ Server has one "Planning" as added, except: daily Mon Dec 21–Tue Dec 22, times undefined
- ✓ Server has no "Retro"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Review" on Wed Dec 23 in the grid

![Click "Review" on Wed Dec 23 in the grid](02.jpg)

### 3. Delete with "Delete this occurrence" in the "Actions" menu

![Delete with "Delete this occurrence" in the "Actions" menu](03.jpg)

### 4. Click "Planning" on Wed Dec 23 in the grid

![Click "Planning" on Wed Dec 23 in the grid](04.jpg)

### 5. Delete with "Delete this and future occurrences" in the "Actions" menu

![Delete with "Delete this and future occurrences" in the "Actions" menu](05.jpg)

### 6. Click "Retro" on Wed Dec 23 in the grid

![Click "Retro" on Wed Dec 23 in the grid](06.jpg)

### 7. Delete with "Delete entire series" in the "Actions" menu

![Delete with "Delete entire series" in the "Actions" menu](07.jpg)
