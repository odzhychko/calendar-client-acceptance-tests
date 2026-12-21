[← All stories](../../../../README.md)

# 08-03 In the popover, choose a mode, then click "More details" — the full editor opens already in that mode

❌ **failed** · 15.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor.spec.ts:135` · 08 Full editor · retry 1

## 1. Open Wednesday's "Team sync" and choose "Edit entire series"

![Open Wednesday's "Team sync" and choose "Edit entire series"](01.jpg)

## ❌ Failed: Click "More details" — the full editor opens editable, in "entire series"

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-b16a8--opens-already-in-that-mode-chromium-retry1/trace.zip`
