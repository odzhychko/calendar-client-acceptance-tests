[← All stories](../../../../README.md)

# 04-03 In "this occurrence", the recurrence and calendar pickers are read-only

✅ **passed** · 6.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence.spec.ts:77` · 04 This occurrence

## Steps

**Setup**

- *A second calendar, so that the calendar picker could offer a choice*
- On the server, add the calendar "Work"
- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the week of Wed Dec 23**

*The calendar and the recurrence cannot be changed*

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"**

- ✓ Popover is editing
- ✓ Popover does not let the calendar change
- ✓ Popover shows the recurrence "Daily"
- ✓ Popover does not let the recurrence change

*For comparison: close, and edit it again in "entire series" — both can be changed there*

**3. Close the popover**

**4. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

- ✓ Popover lets the calendar change
- ✓ Popover lets the recurrence change

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Close the popover

![Close the popover](03.jpg)

### 4. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](04.jpg)
