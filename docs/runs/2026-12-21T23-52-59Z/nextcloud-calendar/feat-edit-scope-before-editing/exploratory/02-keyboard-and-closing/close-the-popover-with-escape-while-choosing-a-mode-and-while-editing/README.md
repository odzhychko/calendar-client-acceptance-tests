[← All stories](../../../../../README.md)

# Close the popover with Escape while choosing a mode and while editing

✅ **passed** · 8.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/exploratory/02-keyboard-and-closing.spec.ts:15` · 02 Keyboard and closing

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Wednesday's "Team sync" and click "Edit" — the mode menu opens*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 in the grid**

**3. Open the "Edit" menu**

- ✓ Popover offers "Edit this occurrence", "Edit this and future occurrences", "Edit entire series"

*Press Escape — the menu and the whole popover close*

**4. Press Escape**

- ✓ Popover is closed

*Open it again and choose "Edit this occurrence" — the cursor is in the title; press Escape — nothing happens*

**5. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"**

- ✓ Popover has the focus in the title

**6. Press Escape**

- ✓ Popover shows the hint "Changes apply to this occurrence only"

*Click the mode hint, so the cursor leaves the title, and press Escape — without changes, the popover closes*

**7. Click the edit mode hint**

**8. Press Escape**

- ✓ Popover is closed

*Open it again, choose "Edit entire series", change the title to "Weekly sync", click the mode hint and press Escape — "Discard changes?" appears*

**9. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

**10. Set the title to "Weekly sync"**

**11. Click the edit mode hint**

**12. Press Escape**

- ✓ "Discard changes?" asks

*Click "Discard" — the popover closes, every day still shows "Team sync"*

**13. Click "Discard" in "Discard changes?"**

- ✓ Popover is closed
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; nothing else
- ✓ Server has no "Weekly sync"
- ✓ Server has one "Team sync" as added

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 in the grid

![Click "Team sync" on Wed Dec 23 in the grid](02.jpg)

### 3. Open the "Edit" menu

![Open the "Edit" menu](03.jpg)

### 4. Press Escape

![Press Escape](04.jpg)

### 5. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"](05.jpg)

### 6. Press Escape

![Press Escape](06.jpg)

### 7. Click the edit mode hint

![Click the edit mode hint](07.jpg)

### 8. Press Escape

![Press Escape](08.jpg)

### 9. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](09.jpg)

### 10. Set the title to "Weekly sync"

![Set the title to "Weekly sync"](10.jpg)

### 11. Click the edit mode hint

![Click the edit mode hint](11.jpg)

### 12. Press Escape

![Press Escape](12.jpg)

### 13. Click "Discard" in "Discard changes?"

![Click "Discard" in "Discard changes?"](13.jpg)
