[← All stories](../../../../README.md)

# 07-05 After saving in the popover, it returns to view mode; choose a mode again (it can differ), edit, press Back — the changes are saved in the new mode

❌ **failed** · 11.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/07-auto-save-and-shortcuts.spec.ts:237` · 07 Auto-save and shortcuts · retry 1

> **Known bug, probably also on main:** Saving on leaving the editor never runs: its route guards are in a mixin, where Vue Router does not look for them

## 1. Open Wednesday's "Team sync", choose "Edit entire series", set the location "Room 2" and click "Update" — the popover returns to view mode

![Open Wednesday's "Team sync", choose "Edit entire series", set the location "Room 2" and click "Update" — the popover returns to view mode](01.jpg)

## 2. Click "Edit" → "Edit this occurrence" and change the title to "Team sync (remote)"

![Click "Edit" → "Edit this occurrence" and change the title to "Team sync (remote)"](02.jpg)

## ❌ Failed: Press the browser's Back button — the popover closes; Wednesday shows "Team sync (remote)", the other days "Team sync"

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.fc').locator('.fc-event[aria-label^="Team sync (remote), "][aria-label*=" Wednesday, December 2, 2026"]')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.fc').locator('.fc-event[aria-label^="Team sync (remote), "][aria-label*=" Wednesday, December 2, 2026"]') with timeout 5000ms
  - waiting for locator('.fc').locator('.fc-event[aria-label^="Team sync (remote), "][aria-label*=" Wednesday, December 2, 2026"]')
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-563c6-s-are-saved-in-the-new-mode-chromium-retry1/trace.zip`
