[← All stories](../../../../../README.md)

# Move a weekly series from Wednesday to Thursday in "entire series" — it repeats on Thursdays

❌ **failed** · 13.5s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/01-series-moved-to-another-weekday.spec.ts:18` · 01 Series moved to another weekday · retry 1

> **Known bug, probably also on main:** Moving a series to another weekday keeps its weekdays (BYDAY), so it still repeats on the old one

## 1. Open "Planning" this Wednesday, choose "Edit entire series" and change the start date to Thursday

![Open "Planning" this Wednesday, choose "Edit entire series" and change the start date to Thursday](01.jpg)

## ❌ Failed: Click "Update" — "Planning" moves to Thursday

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.fc').locator('.fc-event[aria-label^="Planning, "][aria-label*=" Thursday, December 24, 2026"]')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.fc').locator('.fc-event[aria-label^="Planning, "][aria-label*=" Thursday, December 24, 2026"]') with timeout 5000ms
  - waiting for locator('.fc').locator('.fc-event[aria-label^="Planning, "][aria-label*=" Thursday, December 24, 2026"]')
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-048a2-s-—-it-repeats-on-Thursdays-chromium-retry1/trace.zip`
