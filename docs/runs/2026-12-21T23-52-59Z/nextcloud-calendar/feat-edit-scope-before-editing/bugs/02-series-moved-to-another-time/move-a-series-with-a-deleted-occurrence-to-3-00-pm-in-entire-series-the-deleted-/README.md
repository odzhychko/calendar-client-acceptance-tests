[← All stories](../../../../../README.md)

# Move a series with a deleted occurrence to 3:00 PM in "entire series" — the deleted occurrence stays deleted

✅ **passed** · 5.7s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time.spec.ts:83` · 02 Series moved to another time

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, deleted [Wed Dec 23]

*Wednesday has no "Team sync"*

**1. Open the week of Mon Dec 21**

- ✓ User sees "Team sync" 4 times

**2. Click "Team sync" on Mon Dec 21 and choose "Edit entire series"**

**3. Set the start time to 15:00**

*Click "Update" — "Team sync" moves to 3:00 PM; Wednesday stays free*

**4. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 15:00–16:00; Wed Dec 23 nothing; nothing else
- ✓ Server has one "Team sync" as added, except: at 15:00–16:00, deleted [Wed Dec 23 15:00]

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Team sync" on Mon Dec 21 and choose "Edit entire series"

![Click "Team sync" on Mon Dec 21 and choose "Edit entire series"](02.jpg)

### 3. Set the start time to 15:00

![Set the start time to 15:00](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
