[← All stories](../../../../README.md)

# 02-04 After choosing a mode, a hint above the title shows it; the mode can't be switched until saving or closing the editor

✅ **passed** · 8.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode.spec.ts:65` · 02 Choosing the edit mode

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

*The hint says "this occurrence", and there is no "Edit" menu to switch*

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"**

- ✓ Popover shows the hint "Changes apply to this occurrence only"
- ✓ Popover has no "Edit" button

*Close the editor and edit the occurrence again in "this and future" — the hint says so*

**3. Close the popover**

**4. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"**

- ✓ Popover shows the hint "Changes apply to this and all future occurrences"
- ✓ Popover has no "Edit" button

*Close the editor and edit the occurrence again in "entire series" — the hint says so*

**5. Close the popover**

**6. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

- ✓ Popover shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."
- ✓ Popover has no "Edit" button

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Close the popover

![Close the popover](03.jpg)

### 4. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"

![Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"](04.jpg)

### 5. Close the popover

![Close the popover](05.jpg)

### 6. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](06.jpg)
