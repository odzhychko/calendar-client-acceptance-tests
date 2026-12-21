[← All stories](../../../../../README.md)

# Drag and resize occurrences of a recurring event, then rename the series

❌ **failed** · 15.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/exploratory/01-drag-and-resize.spec.ts:15` · 01 Drag and resize in the grid · retry 1

## 1. Drag Wednesday's "Team sync" to Thursday 4:00 PM — it moves, without asking which occurrences to change

![Drag Wednesday's "Team sync" to Thursday 4:00 PM — it moves, without asking which occurrences to change](01.jpg)

## 2. Drag the lower edge of Tuesday's "Team sync" to 4:00 PM — it ends at 4:00 PM, without asking

![Drag the lower edge of Tuesday's "Team sync" to 4:00 PM — it ends at 4:00 PM, without asking](02.jpg)

## 3. Open Tuesday's "Team sync" and click "Edit" — like any changed occurrence, it offers "this occurrence" and "entire series" only

![Open Tuesday's "Team sync" and click "Edit" — like any changed occurrence, it offers "this occurrence" and "entire series" only](03.jpg)

## ❌ Failed: Choose "Edit entire series", change the title to "Daily sync" and click "Update"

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-4fe7c-vent-then-rename-the-series-chromium-retry1/trace.zip`
