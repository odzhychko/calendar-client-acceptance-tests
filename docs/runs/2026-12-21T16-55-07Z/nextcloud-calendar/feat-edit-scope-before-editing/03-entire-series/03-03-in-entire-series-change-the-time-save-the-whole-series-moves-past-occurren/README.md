[← All stories](../../../../README.md)

# 03-03 In "entire series", change the time, save — the whole series moves, past occurrences included, without any warning; an existing exception keeps its own time and title

❌ **failed** · 15.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series.spec.ts:111` · 03 Entire series · retry 1

> **Known bug, probably new in the branch:** Moving a series to another time no longer moves its changed occurrences along, so saving asks to remove them (see bugs/02)

## 1. Open Wednesday's "Team sync" and choose "Edit entire series"

![Open Wednesday's "Team sync" and choose "Edit entire series"](01.jpg)

## 2. Change the start time to 10:00

![Change the start time to 10:00](02.jpg)

## ❌ Failed: Click "Update" — it saves without any warning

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-94107-eeps-its-own-time-and-title-chromium-retry1/trace.zip`
