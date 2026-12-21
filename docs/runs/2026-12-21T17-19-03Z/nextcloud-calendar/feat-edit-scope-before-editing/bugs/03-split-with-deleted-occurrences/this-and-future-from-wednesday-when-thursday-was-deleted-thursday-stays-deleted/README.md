[← All stories](../../../../../README.md)

# "This and future" from Wednesday when Thursday was deleted — Thursday stays deleted

❌ **failed** · 12.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/03-split-with-deleted-occurrences.spec.ts:22` · 03 Split with deleted occurrences · retry 1

> **Known bug, probably also on main:** Splitting a series drops its deleted occurrences from the new series, so they come back

## 1. Open Wednesday's "Team sync" — Thursday has none; choose "Edit this and future occurrences" and change the title to "Team sync (new)"

![Open Wednesday's "Team sync" — Thursday has none; choose "Edit this and future occurrences" and change the title to "Team sync (new)"](01.jpg)

## ❌ Failed: Click "Update" — Wednesday and Friday are "Team sync (new)"; Thursday stays free

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.fc').locator('.fc-event[aria-label^="Team sync (new), "][aria-label*=" Thursday, December 24, 2026"]')
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('.fc').locator('.fc-event[aria-label^="Team sync (new), "][aria-label*=" Thursday, December 24, 2026"]') with timeout 5000ms
  - waiting for locator('.fc').locator('.fc-event[aria-label^="Team sync (new), "][aria-label*=" Thursday, December 24, 2026"]')
    14 × locator resolved to 1 element
       - unexpected value "1"
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-07860-ed-—-Thursday-stays-deleted-chromium-retry1/trace.zip`
