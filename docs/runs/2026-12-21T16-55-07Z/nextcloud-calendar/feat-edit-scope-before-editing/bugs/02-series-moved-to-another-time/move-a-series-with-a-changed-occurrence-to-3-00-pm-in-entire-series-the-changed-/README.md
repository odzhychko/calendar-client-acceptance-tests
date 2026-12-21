[← All stories](../../../../../README.md)

# Move a series with a changed occurrence to 3:00 PM in "entire series" — the changed occurrence stays, without asking

❌ **failed** · 16.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time.spec.ts:40` · 02 Series moved to another time · retry 1

> **Known bug, probably new in the branch:** Moving a series to another time no longer moves its changed occurrences along, so saving asks to remove them

## 1. Open Monday's "Team sync" — Thursday's is "Team sync (moved)" at 4:00 PM; choose "Edit entire series" and change the start time to 3:00 PM

![Open Monday's "Team sync" — Thursday's is "Team sync (moved)" at 4:00 PM; choose "Edit entire series" and change the start time to 3:00 PM](01.jpg)

## ❌ Failed: Click "Update" — it saves without asking to remove changed occurrences

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('dialog', { name: 'Remove modified occurrences?' }).or(getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__footer').getByRole('button', { name: 'Edit', exact: true }).and(getByRole('dialog', { name: 'Simple event editor' }).locator('button[aria-haspopup="menu"]')))
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('dialog', { name: 'Remove modified occurrences?' }).or(getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__footer').getByRole('button', { name: 'Edit', exact: true }).and(getByRole('dialog', { name: 'Simple event editor' }).locator('button[aria-haspopup="menu"]'))) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Remove modified occurrences?' }).or(getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__footer').getByRole('button', { name: 'Edit', exact: true }).and(getByRole('dialog', { name: 'Simple event editor' }).locator('button[aria-haspopup="menu"]')))
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-4a3e5-rrence-stays-without-asking-chromium-retry1/trace.zip`
