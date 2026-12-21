[← All stories](../../../../../README.md)

# Choose "this and future" in the popover, click "More details", change the title and click "Update" — the series is split from that occurrence

✅ **passed** · 7.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/04-full-editor.spec.ts:6` · 04 Full editor

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Wednesday's "Team sync", choose "Edit this and future occurrences" and click "More details" — the full editor opens in that mode*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"**

**3. Click "More details"**

- ✓ Full editor shows the hint "Changes apply to this and all future occurrences"

*Change the title to "Team sync (new format)" and click "Update" — Wednesday to Friday are "Team sync (new format)", Monday and Tuesday "Team sync"*

**4. Set the title to "Team sync (new format)"**

**5. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Tue Dec 22 "Team sync" 14:00–15:00; Wed Dec 23–Fri Dec 25 "Team sync (new format)" 14:00–15:00; nothing else
- *The series now ends before Wednesday, where the new one starts*
- ✓ Server has one "Team sync" as added, except: daily Mon Dec 21–Tue Dec 22, times undefined
- ✓ Server has one "Team sync (new format)": on Wed Dec 23, at 14:00, time zone Europe/Berlin

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"

![Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"](02.jpg)

### 3. Click "More details"

![Click "More details"](03.jpg)

### 4. Set the title to "Team sync (new format)"

![Set the title to "Team sync (new format)"](04.jpg)

### 5. Click "Update"

![Click "Update"](05.jpg)
