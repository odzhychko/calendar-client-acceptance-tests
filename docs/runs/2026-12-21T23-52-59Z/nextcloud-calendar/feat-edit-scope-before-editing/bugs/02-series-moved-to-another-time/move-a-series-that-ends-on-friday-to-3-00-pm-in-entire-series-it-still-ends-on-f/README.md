[← All stories](../../../../../README.md)

# Move a series that ends on Friday to 3:00 PM in "entire series" — it still ends on Friday

✅ **passed** · 5.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time.spec.ts:116` · 02 Series moved to another time

## Steps

**Setup**

- *Every day from Monday to Friday this week, until the start of Friday's occurrence, as Thunderbird and other clients write the end of a series*
- On the server, add "Team sync": on Mon Dec 21, at 14:00–15:00, repeats daily, until Fri Dec 25 14:00

*"Team sync" repeats until Friday*

**1. Open the week of Mon Dec 21**

- ✓ User sees "Team sync" 5 times

**2. Click "Team sync" on Mon Dec 21 and choose "Edit entire series"**

**3. Set the start time to 15:00**

*Click "Update" — "Team sync" moves to 3:00 PM, Friday included*

**4. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 15:00–16:00; nothing else
- *The end moves along with the start*
- ✓ Server has one "Team sync" as added, except: on Mon Dec 21, at 15:00–16:00, repeats daily, times undefined, until Fri Dec 25 15:00

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Team sync" on Mon Dec 21 and choose "Edit entire series"

![Click "Team sync" on Mon Dec 21 and choose "Edit entire series"](02.jpg)

### 3. Set the start time to 15:00

![Set the start time to 15:00](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
