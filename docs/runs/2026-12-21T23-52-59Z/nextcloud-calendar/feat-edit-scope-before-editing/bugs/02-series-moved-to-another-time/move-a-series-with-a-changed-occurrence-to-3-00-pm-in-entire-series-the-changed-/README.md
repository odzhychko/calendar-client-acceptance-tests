[← All stories](../../../../../README.md)

# Move a series with a changed occurrence to 3:00 PM in "entire series" — the changed occurrence stays, without asking

✅ **passed** · 6.7s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time.spec.ts:36` · 02 Series moved to another time

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Thu Dec 24 (at 16:00–17:00, title "Team sync (moved)"))

*Thursday's is "Team sync (moved)" at 4:00 PM*

**1. Open the week of Mon Dec 21**

- ✓ User sees "Team sync (moved)" on Thu Dec 24, 16:00–17:00

**2. Click "Team sync" on Mon Dec 21 and choose "Edit entire series"**

**3. Set the start time to 15:00**

*Click "Update" — it saves without asking to remove changed occurrences: the popover closes as the occurrence it was opened on (Monday at 14:00) moved; the question would keep it open*

**4. Click "Update"**

- ✓ "Remove modified occurrences?" does not ask
- *"Team sync" is at 3:00 PM; Thursday's "Team sync (moved)" keeps 4:00 PM*
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 15:00–16:00; Thu Dec 24 "Team sync (moved)" 16:00–17:00; nothing else
- *The changed occurrence still refers to Thursday's occurrence, now at 15:00*
- ✓ Server has one "Team sync" as added, except: at 15:00–16:00, changed (Thu Dec 24 15:00 (title "Team sync (moved)", on Thu Dec 24, at 16:00–17:00))

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Team sync" on Mon Dec 21 and choose "Edit entire series"

![Click "Team sync" on Mon Dec 21 and choose "Edit entire series"](02.jpg)

### 3. Set the start time to 15:00

![Set the start time to 15:00](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
