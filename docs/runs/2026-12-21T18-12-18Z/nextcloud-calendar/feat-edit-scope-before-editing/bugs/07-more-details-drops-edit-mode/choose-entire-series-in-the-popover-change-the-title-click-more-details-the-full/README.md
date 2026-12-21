[← All stories](../../../../../README.md)

# Choose "entire series" in the popover, change the title, click "More details" — the full editor keeps the mode and the new title

❌ **failed** · 14.7s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/07-more-details-drops-edit-mode.spec.ts:28` · 07 More details drops the edit mode · retry 1

> **Known bug, probably new in the branch:** After choosing a mode in the popover, "More details" opens the full editor read-only and drops the changes made in the popover

## 1. Open Wednesday's "Team sync", choose "Edit entire series" and change the title to "Team sync (new format)"

![Open Wednesday's "Team sync", choose "Edit entire series" and change the title to "Team sync (new format)"](01.jpg)

## ❌ Failed: Click "More details" — the full editor is in "entire series" and shows "Team sync (new format)"

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('dialog', { name: 'Detailed event editor' }).locator('.app-full__edit-mode')
Expected: "Changes apply to the entire series. Dates refer to the first occurrence."
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByRole('dialog', { name: 'Detailed event editor' }).locator('.app-full__edit-mode') with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Detailed event editor' }).locator('.app-full__edit-mode')
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-5eb4d--the-mode-and-the-new-title-chromium-retry1/trace.zip`
