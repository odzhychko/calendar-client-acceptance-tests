[← All stories](../../../../README.md)

# 07-02 Edit an occurrence in the popover (any mode), then press the browser's Back button — the changes are saved in the chosen mode, without asking again

❌ **failed** · 13.9s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts.spec.ts:62` · 07 Auto-save and shortcuts · retry 1

## 1. Open "Team sync" this Wednesday, choose "Edit this and future occurrences" and change the title to "Team sync (new format)"

![Open "Team sync" this Wednesday, choose "Edit this and future occurrences" and change the title to "Team sync (new format)"](01.jpg)

## ❌ Failed: Press the browser's Back button — the popover closes without asking, and the grid shows "Team sync (new format)"

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.fc').locator('.fc-event[aria-label^="Team sync (new format), "]')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.fc').locator('.fc-event[aria-label^="Team sync (new format), "]') with timeout 5000ms
  - waiting for locator('.fc').locator('.fc-event[aria-label^="Team sync (new format), "]')
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-c029e-n-mode-without-asking-again-chromium-retry1/trace.zip`
