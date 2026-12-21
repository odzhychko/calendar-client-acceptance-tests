[← All stories](../../../../README.md)

# 03-04 In "entire series", change the recurrence so an existing exception no longer fits — "Remove modified occurrences?" appears; Cancel keeps the editor open with nothing saved; Save removes the exception

⏱️ **timedOut** · 31.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series.spec.ts:192` · 03 Entire series · retry 1

## 1. Open Monday's "Team sync", the first occurrence, and choose "Edit entire series"

![Open Monday's "Team sync", the first occurrence, and choose "Edit entire series"](01.jpg)

## 2. Let the recurrence end after 2 occurrences — Thursday's modified occurrence no longer fits

![Let the recurrence end after 2 occurrences — Thursday's modified occurrence no longer fits](02.jpg)

## 3. Click "Update" — "Remove modified occurrences?" appears

![Click "Update" — "Remove modified occurrences?" appears](03.jpg)

## 4. Click "Cancel" — the editor stays open with the changes

![Click "Cancel" — the editor stays open with the changes](04.jpg)

## 5. Click "Update" again and confirm with "Save"

![Click "Update" again and confirm with "Save"](05.jpg)

## ⏱️ Failed: Close the popover — "Team sync" is left on Monday and Tuesday; Thursday's "Team sync (moved)" is gone

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('dialog', { name: 'Simple event editor' }).getByRole('button', { name: 'Close', exact: true })
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-02f0b--Save-removes-the-exception-chromium-retry1/trace.zip`
