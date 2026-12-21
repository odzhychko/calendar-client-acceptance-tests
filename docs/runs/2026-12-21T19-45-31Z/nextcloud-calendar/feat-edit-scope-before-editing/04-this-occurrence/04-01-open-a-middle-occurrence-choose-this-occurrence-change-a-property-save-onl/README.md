[← All stories](../../../../README.md)

# 04-01 Open a middle occurrence, choose "this occurrence", change a property, save — only that occurrence changes

❌ **failed** · 9.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence.spec.ts:9` · 04 This occurrence · retry 1

## 1. Open Wednesday's "Team sync" and choose "Edit this occurrence"

![Open Wednesday's "Team sync" and choose "Edit this occurrence"](01.jpg)

## ❌ Failed: Set the location "Room 2" and click "Update"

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-8a403-nly-that-occurrence-changes-chromium-retry1/trace.zip`
