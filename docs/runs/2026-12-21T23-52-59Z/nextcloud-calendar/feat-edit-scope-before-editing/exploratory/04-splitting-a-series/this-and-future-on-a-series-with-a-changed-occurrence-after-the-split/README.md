[← All stories](../../../../../README.md)

# "This and future" on a series with a changed occurrence after the split

✅ **passed** · 5.5s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/exploratory/04-splitting-a-series.spec.ts:14` · 04 Splitting a series

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Thu Dec 24 (at 16:00–17:00, title "Team sync (moved)"))

**1. Open the week of Wed Dec 23**

- ✓ User sees "Team sync (moved)" on Thu Dec 24, 16:00–17:00

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"**

**3. Set the title to "Team sync (new)"**

*Click "Update" — the popover closes without a warning; Wednesday to Friday are "Team sync (new)", Thursday at 2:00 PM: the move to 4:00 PM is gone*

**4. Click "Update"**

- ✓ "Remove modified occurrences?" does not ask
- ✓ User sees the week: Mon Dec 21–Tue Dec 22 "Team sync" 14:00–15:00; Wed Dec 23–Fri Dec 25 "Team sync (new)" 14:00–15:00; nothing else
- *The series now ends before Wednesday, on a date and time*
- ✓ Server has one "Team sync" as added, except: daily Mon Dec 21–Tue Dec 22, rrule matching /^FREQ=DAILY;UNTIL=\d{8}T\d{6}Z$/, changed ()
- ✓ Server has one "Team sync (new)": on Wed Dec 23, at 14:00, time zone Europe/Berlin

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"

![Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"](02.jpg)

### 3. Set the title to "Team sync (new)"

![Set the title to "Team sync (new)"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
