[← All stories](../../../../README.md)

# 07-03 Open event A, then event B; edit B, then press Back to return to A — B's changes are saved before A opens

❌ **failed** · 16.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts.spec.ts:125` · 07 Auto-save and shortcuts · retry 1

> **Known bug, probably also on main:** Saving on leaving the editor never runs: its route guards are in a mixin, where Vue Router does not look for them

## 1. Open "Lunch" on Monday

![Open "Lunch" on Monday](01.jpg)

## 2. Open Friday's "Team sync", choose "Edit entire series" and change the title to "Daily sync"

![Open Friday's "Team sync", choose "Edit entire series" and change the title to "Daily sync"](02.jpg)

## ❌ Failed: Press the browser's Back button — "Lunch" opens again, and every day shows "Daily sync"

```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('dialog', { name: 'Simple event editor' })
Expected substring: "Lunch"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toContainText" getByRole('dialog', { name: 'Simple event editor' }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Simple event editor' })
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-efbb5-es-are-saved-before-A-opens-chromium-retry1/trace.zip`
