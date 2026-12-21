[← All stories](../../../../../README.md)

# Choose "entire series" in the popover, change the title, click "More details" — the full editor keeps the mode and the new title

✅ **passed** · 7.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/07-more-details-drops-edit-mode.spec.ts:28` · 07 More details drops the edit mode

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

**3. Set the title to "Team sync (new format)"**

*Click "More details" — the full editor is in "entire series" and shows "Team sync (new format)"*

**4. Click "More details"**

- ✓ Full editor shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."
- ✓ Full editor shows the title "Team sync (new format)"
- ✓ Full editor has no "Edit" menu

*Click "Update" — the editor closes; all five days show "Team sync (new format)"*

**5. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync (new format)" 14:00–15:00; nothing else
- ✓ Server has one "Team sync (new format)" as added, except: title "Team sync (new format)"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the title to "Team sync (new format)"

![Set the title to "Team sync (new format)"](03.jpg)

### 4. Click "More details"

![Click "More details"](04.jpg)

### 5. Click "Update"

![Click "Update"](05.jpg)
