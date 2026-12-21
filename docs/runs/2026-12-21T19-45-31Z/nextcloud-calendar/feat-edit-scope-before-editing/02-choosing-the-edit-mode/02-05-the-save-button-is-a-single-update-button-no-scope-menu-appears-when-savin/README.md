[← All stories](../../../../README.md)

# 02-05 The save button is a single "Update" button; no scope menu appears when saving

❌ **failed** · 12.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/02-choosing-the-edit-mode.spec.ts:174` · 02 Choosing the edit mode · retry 1

## 1. Open Wednesday's "Team sync", choose "Edit this occurrence" and change the title to "Team sync with Anna"

![Open Wednesday's "Team sync", choose "Edit this occurrence" and change the title to "Team sync with Anna"](01.jpg)

## 2. The footer has a single "Update" button, not a menu

![The footer has a single "Update" button, not a menu](02.jpg)

## ❌ Failed: Click "Update" — it saves right away, no scope menu appears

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-1312b-pe-menu-appears-when-saving-chromium-retry1/trace.zip`
