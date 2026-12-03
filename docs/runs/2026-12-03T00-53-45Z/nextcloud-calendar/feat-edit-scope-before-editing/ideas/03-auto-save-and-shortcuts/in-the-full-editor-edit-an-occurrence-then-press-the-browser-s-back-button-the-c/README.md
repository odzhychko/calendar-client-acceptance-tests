[← All stories](../../../../../README.md)

# In the full editor, edit an occurrence, then press the browser's Back button — the changes are saved

❌ **failed** · 11.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts.spec.ts:71` · 03 Auto-save and shortcuts · retry 1

> **Known bug, probably also on main:** Saving on leaving the editor never runs: its route guards are in a mixin, where Vue Router does not look for them

## 1. Open Wednesday's "Team sync" in the full editor, choose "Edit this occurrence" and change the title to "Team sync (remote)"

![Open Wednesday's "Team sync" in the full editor, choose "Edit this occurrence" and change the title to "Team sync (remote)"](01.jpg)

## ❌ Failed: Press the browser's Back button — the editor closes without asking; Wednesday shows "Team sync (remote)"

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

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-563d1-ton-—-the-changes-are-saved-chromium-retry1/trace.zip`
