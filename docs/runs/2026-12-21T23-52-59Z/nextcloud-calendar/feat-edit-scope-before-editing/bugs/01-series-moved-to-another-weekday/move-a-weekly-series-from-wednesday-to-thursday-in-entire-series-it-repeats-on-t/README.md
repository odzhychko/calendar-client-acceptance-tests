[← All stories](../../../../../README.md)

# Move a weekly series from Wednesday to Thursday in "entire series" — it repeats on Thursdays

❌ **failed** · 9.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/01-series-moved-to-another-weekday.spec.ts:15` · 01 Series moved to another weekday · retry 1

> **Known bug, probably also on main:** Moving a series to another weekday keeps its weekdays (BYDAY), so it still repeats on the old one

## Steps

**Setup**

- *Three Wednesdays from this week, stored as the "Repeat" dialog does*
- On the server, add "Planning": on Wed Dec 23, at 10:00–11:00, repeats FREQ=WEEKLY;BYDAY=WE;COUNT=3

**1. Open the week of Wed Dec 23**

**2. Click "Planning" on Wed Dec 23 and choose "Edit entire series"**

**3. Set the start date to Thu Dec 24**

*Click "Update" — "Planning" moves to Thursday*

**4. Click "Update"** ❌

- ✕ User sees the week: Thu Dec 24 "Planning" 10:00–11:00; nothing else

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Planning" on Wed Dec 23 and choose "Edit entire series"

![Click "Planning" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the start date to Thu Dec 24

![Set the start date to Thu Dec 24](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)

## ❌ Failed: User sees the week: Thu Dec 24 "Planning" 10:00–11:00; nothing else

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 3
+ Received  + 1

- Array [
-   "Thu Dec 24: \"Planning\" 10:00–11:00",
- ]
+ Array []

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-048a2-s-—-it-repeats-on-Thursdays-chromium-retry1/trace.zip`
