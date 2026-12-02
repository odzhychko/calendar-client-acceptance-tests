[← All stories](../../../../README.md)

# 07-02 Edit an occurrence in the popover (any mode), then press the browser's Back button — the changes are saved in the chosen mode, without asking again

❌ **failed** · 15.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts.spec.ts:70` · 07 Auto-save and shortcuts · retry 1

> **Known bug, probably also on main:** Saving on leaving the editor never runs: its route guards are in a mixin, where Vue Router does not look for them

## 1. Open Wednesday's "Team sync", choose "Edit this and future occurrences" and change the title to "Team sync (new format)"

![Open Wednesday's "Team sync", choose "Edit this and future occurrences" and change the title to "Team sync (new format)"](01.jpg)

## ❌ Failed: Press the browser's Back button — the popover closes without asking; Wednesday to Friday show "Team sync (new format)", Monday and Tuesday "Team sync"

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.fc').locator('.fc-event[aria-label^="Team sync (new format), "]')
Expected: 3
Received: 0
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('.fc').locator('.fc-event[aria-label^="Team sync (new format), "]') with timeout 5000ms
  - waiting for locator('.fc').locator('.fc-event[aria-label^="Team sync (new format), "]')
    14 × locator resolved to 0 elements
       - unexpected value "0"
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-c029e-n-mode-without-asking-again-chromium-retry1/trace.zip`
