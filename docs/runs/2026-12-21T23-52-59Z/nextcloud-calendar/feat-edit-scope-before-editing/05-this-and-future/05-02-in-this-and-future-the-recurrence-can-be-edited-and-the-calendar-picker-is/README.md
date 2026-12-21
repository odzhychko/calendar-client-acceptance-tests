[← All stories](../../../../README.md)

# 05-02 In "this and future", the recurrence can be edited and the calendar picker is read-only

✅ **passed** · 6.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/05-this-and-future.spec.ts:51` · 05 This and future

## Steps

**Setup**

- *A second calendar, so that the calendar picker could offer a choice*
- On the server, add the calendar "Work"
- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*The calendar cannot be changed*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"**

- ✓ Popover does not let the calendar change

*Click the recurrence's "Edit" — the "Repeat event" dialog opens*

**3. Open the "Repeat event" dialog**

*Let it end after 2 occurrences and click "Set repetition" — the editor shows the new recurrence*

**4. Repeat 2 times in the "Repeat event" dialog**

- ✓ Popover shows the recurrence "2 times"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"

![Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"](02.jpg)

### 3. Open the "Repeat event" dialog

![Open the "Repeat event" dialog](03.jpg)

### 4. Repeat 2 times in the "Repeat event" dialog

![Repeat 2 times in the "Repeat event" dialog](04.jpg)
