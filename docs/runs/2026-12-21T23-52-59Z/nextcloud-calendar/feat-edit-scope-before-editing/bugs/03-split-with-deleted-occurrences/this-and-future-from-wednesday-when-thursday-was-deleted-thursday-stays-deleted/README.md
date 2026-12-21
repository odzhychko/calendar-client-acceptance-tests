[← All stories](../../../../../README.md)

# "This and future" from Wednesday when Thursday was deleted — Thursday stays deleted

❌ **failed** · 10.9s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/03-split-with-deleted-occurrences.spec.ts:19` · 03 Split with deleted occurrences · retry 1

> **Known bug, probably also on main:** Splitting a series drops its deleted occurrences from the new series, so they come back

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, deleted [Thu Dec 24]

*Thursday has no "Team sync"*

**1. Open the week of Wed Dec 23**

- ✓ User sees "Team sync" 4 times

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"**

**3. Set the title to "Team sync (new)"**

*Click "Update" — Wednesday and Friday are "Team sync (new)"; Thursday stays free*

**4. Click "Update"** ❌

- ✕ User sees the week: Mon Dec 21–Tue Dec 22 "Team sync" 14:00–15:00; Wed Dec 23 "Team sync (new)" 14:00–15:00; Fri Dec 25 "Team sync (new)" 14:00–15:00; nothing else

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"

![Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"](02.jpg)

### 3. Set the title to "Team sync (new)"

![Set the title to "Team sync (new)"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)

## ❌ Failed: User sees the week: Mon Dec 21–Tue Dec 22 "Team sync" 14:00–15:00; Wed Dec 23 "Team sync (new)" 14:00–15:00; Fri Dec 25 "Team sync (new)" 14:00–15:00; nothing else

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Array [
    "Mon Dec 21: \"Team sync\" 14:00–15:00",
    "Tue Dec 22: \"Team sync\" 14:00–15:00",
    "Wed Dec 23: \"Team sync (new)\" 14:00–15:00",
+   "Thu Dec 24: \"Team sync (new)\" 14:00–15:00",
    "Fri Dec 25: \"Team sync (new)\" 14:00–15:00",
  ]

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-07860-ed-—-Thursday-stays-deleted-chromium-retry1/trace.zip`
