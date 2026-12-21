[← All stories](../../../../../README.md)

# Open a changed occurrence, choose "entire series" and another calendar — the whole series moves, with the changed occurrence

❌ **failed** · 12.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series.spec.ts:255` · 01 Entire series · retry 1

## ❌ Failed: Open Wednesday's "Team sync (moved)", choose "Edit entire series", choose the calendar "Work" and click "Update"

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-f5b8b-with-the-changed-occurrence-chromium-retry1/trace.zip`
