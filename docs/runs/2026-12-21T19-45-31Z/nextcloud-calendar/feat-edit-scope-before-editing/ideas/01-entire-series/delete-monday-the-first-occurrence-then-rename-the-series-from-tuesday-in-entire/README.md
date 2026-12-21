[← All stories](../../../../../README.md)

# Delete Monday, the first occurrence, then rename the series from Tuesday in "entire series" — every remaining day gets the new title

❌ **failed** · 14.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series.spec.ts:315` · 01 Entire series · retry 1

## 1. Open Monday's "Team sync", the first occurrence, and click "Actions" › "Delete this occurrence" — Monday disappears

![Open Monday's "Team sync", the first occurrence, and click "Actions" › "Delete this occurrence" — Monday disappears](01.jpg)

## 2. Open Tuesday's "Team sync", now the first occurrence, and click "Edit" — the menu offers "this occurrence" and "entire series" only

![Open Tuesday's "Team sync", now the first occurrence, and click "Edit" — the menu offers "this occurrence" and "entire series" only](02.jpg)

## 3. Choose "Edit entire series" and change the title to "Daily sync"

![Choose "Edit entire series" and change the title to "Daily sync"](03.jpg)

## ❌ Failed: Click "Update" and close the popover — Tuesday to Friday are "Daily sync"; Monday stays deleted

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-354d5-ning-day-gets-the-new-title-chromium-retry1/trace.zip`
