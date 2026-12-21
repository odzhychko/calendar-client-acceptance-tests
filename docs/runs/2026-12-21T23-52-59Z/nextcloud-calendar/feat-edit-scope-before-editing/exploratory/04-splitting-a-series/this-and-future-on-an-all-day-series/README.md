[← All stories](../../../../../README.md)

# "This and future" on an all-day series

✅ **passed** · 5.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/exploratory/04-splitting-a-series.spec.ts:58` · 04 Splitting a series

## Steps

**Setup**

- On the server, add "Office day": daily Mon Dec 21–Fri Dec 25, at all day

*Open Wednesday's "Office day", choose "Edit this and future occurrences", change the title to "Remote day" and click "Update" — Monday and Tuesday stay "Office day"*

**1. Open the week of Wed Dec 23**

**2. Click "Office day" on Wed Dec 23 and choose "Edit this and future occurrences"**

**3. Set the title to "Remote day"**

**4. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Tue Dec 22 "Office day" all day; Wed Dec 23–Fri Dec 25 "Remote day" all day; nothing else
- *An all-day series ends on a date, without a time*
- ✓ Server has one "Office day" as added, except: daily Mon Dec 21–Tue Dec 22, rrule matching /^FREQ=DAILY;UNTIL=\d{8}$/
- ✓ Server has one "Remote day": on Wed Dec 23, at all day

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Office day" on Wed Dec 23 and choose "Edit this and future occurrences"

![Click "Office day" on Wed Dec 23 and choose "Edit this and future occurrences"](02.jpg)

### 3. Set the title to "Remote day"

![Set the title to "Remote day"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
