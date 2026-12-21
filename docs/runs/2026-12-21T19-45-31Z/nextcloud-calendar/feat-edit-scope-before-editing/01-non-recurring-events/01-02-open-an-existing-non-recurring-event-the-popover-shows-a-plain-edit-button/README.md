[← All stories](../../../../README.md)

# 01-02 Open an existing non-recurring event — the popover shows a plain "Edit" button; edit the title and save — it updates correctly

❌ **failed** · 12.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events.spec.ts:50` · 01 Non-recurring events · retry 1

## 1. Open "Dentist"

![Open "Dentist"](01.jpg)

## 2. The popover shows a plain "Edit" button, not a menu

![The popover shows a plain "Edit" button, not a menu](02.jpg)

## 3. Click "Edit" — the editor opens directly

![Click "Edit" — the editor opens directly](03.jpg)

## ❌ Failed: Change the title and click "Update"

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-724a3-save-—-it-updates-correctly-chromium-retry1/trace.zip`
