[← All stories](../../../../../README.md)

# "Cancel" in "Discard changes?" — the popover keeps editing, with the changes

❌ **failed** · 11.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts.spec.ts:8` · 03 Auto-save and shortcuts · retry 1

## 1. Open Wednesday's "Team sync", choose "Edit this occurrence", change the title to "Team sync (remote)" and click outside the popover — "Discard changes?" appears

![Open Wednesday's "Team sync", choose "Edit this occurrence", change the title to "Team sync (remote)" and click outside the popover — "Discard changes?" appears](01.jpg)

## 2. Click "Cancel" — the popover is still editing, with the new title

![Click "Cancel" — the popover is still editing, with the new title](02.jpg)

## ❌ Failed: Click "Update" — Wednesday shows "Team sync (remote)"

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-a8edd-ps-editing-with-the-changes-chromium-retry1/trace.zip`
