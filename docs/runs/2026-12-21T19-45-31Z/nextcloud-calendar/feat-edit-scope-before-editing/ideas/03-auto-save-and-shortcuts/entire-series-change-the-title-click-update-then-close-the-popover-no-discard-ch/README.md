[← All stories](../../../../../README.md)

# "Entire series": change the title, click "Update", then close the popover — no "Discard changes?"

❌ **failed** · 11.5s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts.spec.ts:226` · 03 Auto-save and shortcuts · retry 1

## 1. Open Wednesday's "Team sync", choose "Edit entire series" and change the title to "Daily sync"

![Open Wednesday's "Team sync", choose "Edit entire series" and change the title to "Daily sync"](01.jpg)

## ❌ Failed: Click "Update" — the popover shows Wednesday's "Daily sync" again, with "Edit"; every day is "Daily sync"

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-e0862-pover-—-no-Discard-changes--chromium-retry1/trace.zip`
