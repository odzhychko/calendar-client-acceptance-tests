[← All stories](../../../../README.md)

# 01-03 Move a non-recurring event to a different calendar — it moves without duplicating

❌ **failed** · 13.5s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events.spec.ts:98` · 01 Non-recurring events · retry 1

## 1. Open "Dentist" from the calendar "Personal" and click "Edit"

![Open "Dentist" from the calendar "Personal" and click "Edit"](01.jpg)

## 2. Choose the calendar "Work"

![Choose the calendar "Work"](02.jpg)

## ❌ Failed: Click "Update" — the event is in "Work"

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__footer').getByRole('button', { name: 'Edit', exact: true }).and(getByRole('dialog', { name: 'Simple event editor' }).locator('button:not([aria-haspopup])'))
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__footer').getByRole('button', { name: 'Edit', exact: true }).and(getByRole('dialog', { name: 'Simple event editor' }).locator('button:not([aria-haspopup])')) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__footer').getByRole('button', { name: 'Edit', exact: true }).and(getByRole('dialog', { name: 'Simple event editor' }).locator('button:not([aria-haspopup])'))
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-1bbcb-t-moves-without-duplicating-chromium-retry1/trace.zip`
