[← All stories](../../../../../README.md)

# Choose "this occurrence" in the popover, click "More details", change the title and click "Update" — only that occurrence changes

❌ **failed** · 13.9s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/04-full-editor.spec.ts:59` · 04 Full editor · retry 1

## ❌ Failed: Open Wednesday's "Team sync", choose "Edit this occurrence" and click "More details" — the full editor opens in that mode

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('dialog', { name: 'Detailed event editor' }).locator('.app-full__edit-mode')
Expected: "Changes apply to this occurrence only"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByRole('dialog', { name: 'Detailed event editor' }).locator('.app-full__edit-mode') with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Detailed event editor' }).locator('.app-full__edit-mode')
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-0d6f8-nly-that-occurrence-changes-chromium-retry1/trace.zip`
