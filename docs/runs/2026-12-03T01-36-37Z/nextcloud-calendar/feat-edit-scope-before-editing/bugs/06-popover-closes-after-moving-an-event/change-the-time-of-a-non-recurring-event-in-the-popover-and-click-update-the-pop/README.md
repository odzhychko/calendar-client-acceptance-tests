[← All stories](../../../../../README.md)

# Change the time of a non-recurring event in the popover and click "Update" — the popover shows the event at its new time

❌ **failed** · 12.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/06-popover-closes-after-moving-an-event.spec.ts:24` · 06 Popover closes after moving an event · retry 1

> **Known bug, probably new in the branch:** After saving a new time, the popover closes instead of showing the event: it looks the event up by its old start

## 1. Open "Dentist", click "Edit" and change the start time to 12:00 PM

![Open "Dentist", click "Edit" and change the start time to 12:00 PM](01.jpg)

## ❌ Failed: Click "Update" — the popover shows "Dentist" at 12:00 PM, with "Edit" to change it again

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('dialog', { name: 'Simple event editor' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('dialog', { name: 'Simple event editor' }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Simple event editor' })
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-a56e3-s-the-event-at-its-new-time-chromium-retry1/trace.zip`
