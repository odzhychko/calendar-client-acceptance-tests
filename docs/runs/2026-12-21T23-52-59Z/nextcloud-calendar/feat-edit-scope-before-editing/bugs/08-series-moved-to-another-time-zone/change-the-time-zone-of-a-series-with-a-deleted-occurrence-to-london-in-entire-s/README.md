[← All stories](../../../../../README.md)

# Change the time zone of a series with a deleted occurrence to London in "entire series" — the deleted occurrence stays deleted

❌ **failed** · 13.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/08-series-moved-to-another-time-zone.spec.ts:81` · 08 Series moved to another time zone · retry 1

> **Known bug, probably also on main:** Changing the time zone of a series keeps its deleted occurrences (EXDATE) at the old time, so they come back

## Steps

**Setup**

- *At 14:00 Berlin time*
- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, deleted [Tue Dec 22]

**1. Open the week of Wed Dec 23**

- ✓ User does not see "Team sync" on Tue Dec 22

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

**3. Set the time zone to London**

*Click "Update" — the popover closes; "Team sync" is at 3:00 PM Berlin time on four days; Tuesday stays free*

**4. Click "Update"** ❌

- ✕ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 15:00–16:00; Tue Dec 22 nothing; nothing else

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the time zone to London

![Set the time zone to London](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)

## ❌ Failed: User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 15:00–16:00; Tue Dec 22 nothing; nothing else

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Array [
    "Mon Dec 21: \"Team sync\" 15:00–16:00",
+   "Tue Dec 22: \"Team sync\" 15:00–16:00",
    "Wed Dec 23: \"Team sync\" 15:00–16:00",
    "Thu Dec 24: \"Team sync\" 15:00–16:00",
    "Fri Dec 25: \"Team sync\" 15:00–16:00",
  ]

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-b5ca3-ed-occurrence-stays-deleted-chromium-retry1/trace.zip`
