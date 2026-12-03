[← All stories](../../../../../README.md)

# Move a series that ends on Friday to 3:00 PM in "entire series" — it still ends on Friday

❌ **failed** · 12.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time.spec.ts:183` · 02 Series moved to another time · retry 1

> **Known bug, probably also on main:** Moving a series later keeps its end (UNTIL) at the old time, so its last occurrence is lost

## 1. Open Monday's "Team sync" — it repeats until Friday; choose "Edit entire series" and change the start time to 3:00 PM

![Open Monday's "Team sync" — it repeats until Friday; choose "Edit entire series" and change the start time to 3:00 PM](01.jpg)

## ❌ Failed: Click "Update" — "Team sync" moves to 3:00 PM, Friday included

```
Error: expect(locator).toHaveAccessibleName(expected) failed

Locator: locator('.fc').locator('.fc-event[aria-label^="Team sync, "][aria-label*=" Friday, December 4, 2026"]')
Expected: "Team sync, Friday, December 4, 2026 at 3:00 PM to 4:00 PM"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAccessibleName" locator('.fc').locator('.fc-event[aria-label^="Team sync, "][aria-label*=" Friday, December 4, 2026"]') with timeout 5000ms
  - waiting for locator('.fc').locator('.fc-event[aria-label^="Team sync, "][aria-label*=" Friday, December 4, 2026"]')
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-54f07-s-—-it-still-ends-on-Friday-chromium-retry1/trace.zip`
