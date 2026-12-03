[← All stories](../../../../../README.md)

# Move a series with a deleted occurrence to 3:00 PM in "entire series" — the deleted occurrence stays deleted

❌ **failed** · 12.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time.spec.ts:124` · 02 Series moved to another time · retry 1

> **Known bug, probably also on main:** Moving a series to another time keeps its deleted occurrences (EXDATE) at the old time, so they come back

## 1. Open Monday's "Team sync" — Wednesday has none; choose "Edit entire series" and change the start time to 3:00 PM

![Open Monday's "Team sync" — Wednesday has none; choose "Edit entire series" and change the start time to 3:00 PM](01.jpg)

## ❌ Failed: Click "Update" — "Team sync" moves to 3:00 PM; Wednesday stays free

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.fc').locator('.fc-event[aria-label^="Team sync, "][aria-label*=" Wednesday, December 2, 2026"]')
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('.fc').locator('.fc-event[aria-label^="Team sync, "][aria-label*=" Wednesday, December 2, 2026"]') with timeout 5000ms
  - waiting for locator('.fc').locator('.fc-event[aria-label^="Team sync, "][aria-label*=" Wednesday, December 2, 2026"]')
    14 × locator resolved to 1 element
       - unexpected value "1"
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-e8783-ed-occurrence-stays-deleted-chromium-retry1/trace.zip`
