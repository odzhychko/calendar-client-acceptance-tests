[← All stories](../../../../../README.md)

# Choose "Edit this occurrence", press Back, open the same occurrence again — choosing a mode starts editing

❌ **failed** · 12.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/04-edit-mode-kept-after-back.spec.ts:25` · 04 Edit mode kept after Back · retry 1

> **Known bug, probably new in the branch:** After leaving the editor with Back, the chosen edit mode stays, so the same occurrence cannot be edited again

## 1. Open Wednesday's "Team sync" and choose "Edit this occurrence" — the popover is editing

![Open Wednesday's "Team sync" and choose "Edit this occurrence" — the popover is editing](01.jpg)

## 2. Press the browser's Back button without changing anything — the popover closes

![Press the browser's Back button without changing anything — the popover closes](02.jpg)

## ❌ Failed: Open Wednesday's "Team sync" again and choose "Edit this occurrence" — the popover is editing again

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__edit-mode')
Expected: "Changes apply to this occurrence only"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__edit-mode') with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__edit-mode')
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-e49a7-osing-a-mode-starts-editing-chromium-retry1/trace.zip`
