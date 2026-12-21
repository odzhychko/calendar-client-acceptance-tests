[← All stories](../../../../../README.md)

# Extend a series with a changed occurrence from 5 to 7 occurrences in "entire series" — no "Remove modified occurrences?"; the changed occurrence stays

✅ **passed** · 6.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series.spec.ts:32` · 01 Entire series

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Wed Dec 23 (at 16:00–17:00, title "Team sync (moved)"))

**1. Open the week of Mon Dec 21**

**2. Click "Team sync" on Mon Dec 21 and choose "Edit entire series"**

**3. End the recurrence after 7 times**

- ✓ Popover shows the recurrence "7 times"

*Click "Update" — saved without asking, the popover closes (a question would keep it open); Saturday has a "Team sync" too, and Wednesday's "Team sync (moved)" stays*

**4. Click "Update"**

- ✓ "Remove modified occurrences?" does not ask
- ✓ User sees the week: Mon Dec 21–Sat Dec 26 "Team sync" 14:00–15:00; Wed Dec 23 "Team sync (moved)" 16:00–17:00; nothing else
- *The 7th occurrence is on Sunday, in the next week*
- ✓ Server has one "Team sync" as added, except: on Mon Dec 21, repeats daily, times 7

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Team sync" on Mon Dec 21 and choose "Edit entire series"

![Click "Team sync" on Mon Dec 21 and choose "Edit entire series"](02.jpg)

### 3. End the recurrence after 7 times

![End the recurrence after 7 times](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
