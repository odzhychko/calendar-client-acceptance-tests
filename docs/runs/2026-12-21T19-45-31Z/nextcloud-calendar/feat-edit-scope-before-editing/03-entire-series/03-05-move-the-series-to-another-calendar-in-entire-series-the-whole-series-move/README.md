[← All stories](../../../../README.md)

# 03-05 Move the series to another calendar in "entire series" — the whole series moves, no duplicates left behind

❌ **failed** · 9.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series.spec.ts:289` · 03 Entire series · retry 1

## 1. Open Wednesday's "Team sync" and choose "Edit entire series"

![Open Wednesday's "Team sync" and choose "Edit entire series"](01.jpg)

## ❌ Failed: Choose the calendar "Work" and click "Update"

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__footer').getByRole('button', { name: 'Edit', exact: true }).and(getByRole('dialog', { name: 'Simple event editor' }).locator('button[aria-haspopup="menu"]'))
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__footer').getByRole('button', { name: 'Edit', exact: true }).and(getByRole('dialog', { name: 'Simple event editor' }).locator('button[aria-haspopup="menu"]')) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__footer').getByRole('button', { name: 'Edit', exact: true }).and(getByRole('dialog', { name: 'Simple event editor' }).locator('button[aria-haspopup="menu"]'))
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-08da5-s-no-duplicates-left-behind-chromium-retry1/trace.zip`
