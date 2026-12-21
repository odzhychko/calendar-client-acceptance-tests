[← All stories](../../../../../README.md)

# "This and future" from Wednesday when Monday was deleted — the new series still ends on Friday

❌ **failed** · 12.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/03-split-with-deleted-occurrences.spec.ts:57` · 03 Split with deleted occurrences · retry 1

> **Known bug, probably also on main:** Splitting a series with a count leaves out deleted occurrences when counting, so the new series gets one more

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, deleted [Mon Dec 21]

*Monday has no "Team sync"*

**1. Open the week of Wed Dec 23**

- ✓ User sees "Team sync" 4 times

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"**

**3. Set the title to "Team sync (new)"**

*Click "Update" — Wednesday to Friday are "Team sync (new)"; Saturday stays free*

**4. Click "Update"** ❌

- ✕ User sees the week: Tue Dec 22 "Team sync" 14:00–15:00; Wed Dec 23–Fri Dec 25 "Team sync (new)" 14:00–15:00; nothing else

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"

![Click "Team sync" on Wed Dec 23 and choose "Edit this and future occurrences"](02.jpg)

### 3. Set the title to "Team sync (new)"

![Set the title to "Team sync (new)"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)

## ❌ Failed: User sees the week: Tue Dec 22 "Team sync" 14:00–15:00; Wed Dec 23–Fri Dec 25 "Team sync (new)" 14:00–15:00; nothing else

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 1

  Array [
    "Tue Dec 22: \"Team sync\" 14:00–15:00",
    "Wed Dec 23: \"Team sync (new)\" 14:00–15:00",
    "Thu Dec 24: \"Team sync (new)\" 14:00–15:00",
    "Fri Dec 25: \"Team sync (new)\" 14:00–15:00",
+   "Sat Dec 26: \"Team sync (new)\" 14:00–15:00",
  ]

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-5f792-series-still-ends-on-Friday-chromium-retry1/trace.zip`
