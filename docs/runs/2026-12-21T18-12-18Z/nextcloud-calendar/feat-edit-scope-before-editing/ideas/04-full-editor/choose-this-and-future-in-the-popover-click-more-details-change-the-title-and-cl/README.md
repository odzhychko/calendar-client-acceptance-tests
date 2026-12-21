[← All stories](../../../../../README.md)

# Choose "this and future" in the popover, click "More details", change the title and click "Update" — the series is split from that occurrence

❌ **failed** · 14.5s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/04-full-editor.spec.ts:10` · 04 Full editor · retry 1

> **Known bug, probably new in the branch:** After choosing a mode in the popover, "More details" opens the full editor read-only and drops the changes made in the popover (see bugs/07)

## ❌ Failed: Open Wednesday's "Team sync", choose "Edit this and future occurrences" and click "More details" — the full editor opens in that mode

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('dialog', { name: 'Detailed event editor' }).locator('.app-full__edit-mode')
Expected: "Changes apply to this and all future occurrences"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByRole('dialog', { name: 'Detailed event editor' }).locator('.app-full__edit-mode') with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Detailed event editor' }).locator('.app-full__edit-mode')
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-1e207--split-from-that-occurrence-chromium-retry1/trace.zip`
