[← All stories](../../../../../README.md)

# All-day series: choose "this occurrence", change the title, save — only that day changes

❌ **failed** · 9.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/06-general.spec.ts:9` · 06 General · retry 1

## ❌ Failed: Open Wednesday's "Office day", choose "Edit this occurrence", change the title to "Remote day" and click "Update"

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-981d9-ave-—-only-that-day-changes-chromium-retry1/trace.zip`
