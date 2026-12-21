[← All stories](../../../../../README.md)

# "This and future" from Wednesday when Monday was deleted — the new series still ends on Friday

❌ **failed** · 12.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/03-split-with-deleted-occurrences.spec.ts:78` · 03 Split with deleted occurrences · retry 1

> **Known bug, probably also on main:** Splitting a series with a count leaves out deleted occurrences when counting, so the new series gets one more

## 1. Open Wednesday's "Team sync" — Monday has none; choose "Edit this and future occurrences" and change the title to "Team sync (new)"

![Open Wednesday's "Team sync" — Monday has none; choose "Edit this and future occurrences" and change the title to "Team sync (new)"](01.jpg)

## ❌ Failed: Click "Update" — Wednesday to Friday are "Team sync (new)"; Saturday stays free

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.fc').locator('.fc-event[aria-label^="Team sync (new), "][aria-label*=" Saturday, December 26, 2026"]')
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('.fc').locator('.fc-event[aria-label^="Team sync (new), "][aria-label*=" Saturday, December 26, 2026"]') with timeout 5000ms
  - waiting for locator('.fc').locator('.fc-event[aria-label^="Team sync (new), "][aria-label*=" Saturday, December 26, 2026"]')
    14 × locator resolved to 1 element
       - unexpected value "1"
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-5f792-series-still-ends-on-Friday-chromium-retry1/trace.zip`
