[← All stories](../../../../../README.md)

# Rename the series in "entire series", duplicate it and discard the copy, then change Thursday — the series keeps its title

❌ **failed** · 12.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/05-series-change-left-after-duplicate.spec.ts:24` · 05 Series change left after Duplicate · retry 1

> **Known bug, probably new in the branch:** A change made in "entire series" stays in the series when the editor is left without saving or discarding, and is saved with the next change

## 1. Open Wednesday's "Team sync", choose "Edit entire series" and change the title to "Team sync (renamed)"

![Open Wednesday's "Team sync", choose "Edit entire series" and change the title to "Team sync (renamed)"](01.jpg)

## 2. Click "Actions" › "Duplicate" — the popover shows an unsaved copy, "Team sync (renamed)"

![Click "Actions" › "Duplicate" — the popover shows an unsaved copy, "Team sync (renamed)"](02.jpg)

## 3. Click outside the popover and discard the copy — every day still shows "Team sync"

![Click outside the popover and discard the copy — every day still shows "Team sync"](03.jpg)

## 4. Open Thursday's "Team sync", choose "Edit this occurrence" and set the location to "Room 2"

![Open Thursday's "Team sync", choose "Edit this occurrence" and set the location to "Room 2"](04.jpg)

## ❌ Failed: Click "Update" — only Thursday changes; every day is still called "Team sync"

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.fc').locator('.fc-event[aria-label^="Team sync (renamed), "]')
Expected: 0
Received: 5
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('.fc').locator('.fc-event[aria-label^="Team sync (renamed), "]') with timeout 5000ms
  - waiting for locator('.fc').locator('.fc-event[aria-label^="Team sync (renamed), "]')
    14 × locator resolved to 5 elements
       - unexpected value "5"
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-cbf5b--the-series-keeps-its-title-chromium-retry1/trace.zip`
