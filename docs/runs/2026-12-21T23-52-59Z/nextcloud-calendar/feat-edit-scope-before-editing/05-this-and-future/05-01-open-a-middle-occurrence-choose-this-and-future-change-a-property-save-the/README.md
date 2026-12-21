[← All stories](../../../../README.md)

# 05-01 Open a middle occurrence, choose "this and future", change a property, save — the original series ends before that date and a new series starts there with the change; both stay in the original calendar

✅ **passed** · 6.5s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/05-this-and-future.spec.ts:6` · 05 This and future

## Steps

**Setup**

- *A second calendar, to check that nothing ends up there*
- On the server, add the calendar "Work"
- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"**

- ✓ Popover shows the hint "Changes apply to this and all future occurrences"

*Change the title to "Team sync (new format)" and click "Update" — the editor closes*

**3. Set the title to "Team sync (new format)"**

**4. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Tue Dec 22 "Team sync" 14:00–15:00; Wed Dec 23–Fri Dec 25 "Team sync (new format)" 14:00–15:00; nothing else
- *Two series in "Personal": the original one now repeats until just before Wednesday's occurrence (Wednesday 13:59:59), and a new one starts on Wednesday*
- ✓ Server has one "Team sync" as added, except: daily Mon Dec 21–Tue Dec 22, times undefined
- ✓ Server has one "Team sync (new format)": daily Wed Dec 23–Fri Dec 25, at 14:00–15:00, time zone Europe/Berlin
- ✓ Server has no events in "Work"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"

![Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"](02.jpg)

### 3. Set the title to "Team sync (new format)"

![Set the title to "Team sync (new format)"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
