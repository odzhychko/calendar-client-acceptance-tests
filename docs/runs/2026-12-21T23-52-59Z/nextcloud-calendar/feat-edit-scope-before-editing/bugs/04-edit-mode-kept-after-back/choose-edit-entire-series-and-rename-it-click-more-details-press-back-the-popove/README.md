[← All stories](../../../../../README.md)

# Choose "Edit entire series" and rename it, click "More details", press Back — the popover shows "Team sync" and choosing a mode starts editing

❌ **failed** · 12.9s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/04-edit-mode-kept-after-back.spec.ts:74` · 04 Edit mode kept after Back · retry 1

> **Known bug, probably new in the branch:** After leaving the editor with Back, the chosen edit mode stays, so the same occurrence cannot be edited again

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Wednesday's "Team sync", choose "Edit entire series", change the title to "Team sync (renamed)" and click "More details" — the full editor shows the new title*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

**3. Set the title to "Team sync (renamed)"**

**4. Click "More details"**

- ✓ Full editor shows the title "Team sync (renamed)"

*Press the browser's Back button — the popover shows "Team sync", not the unsaved title*

**5. Press the browser's Back button** ❌

- ✓ Popover has an "Edit" menu of edit modes
- ✓ Popover shows "Team sync"
- ✕ Popover does not show "Team sync (renamed)"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the title to "Team sync (renamed)"

![Set the title to "Team sync (renamed)"](03.jpg)

### 4. Click "More details"

![Click "More details"](04.jpg)

### 5. Press the browser's Back button

![Press the browser's Back button](05.jpg)

## ❌ Failed: Popover does not show "Team sync (renamed)"

```
Error: expect(locator).not.toContainText(expected) failed

Locator: getByRole('dialog', { name: 'Simple event editor' })
Expected substring: not "Team sync (renamed)"
Received string: "PersonalTeam sync (renamed)Dec 21, 2026 2:00 PMEurope/BerlinDec 21, 2026 3:00 PMEurope/BerlinMore detailsEdit"
Timeout: 5000ms

Call log:
  - Expect "not toContainText" getByRole('dialog', { name: 'Simple event editor' }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Simple event editor' })
    14 × locator resolved to <div tabindex="-1" role="dialog" aria-modal="true" data-v-1a27a24d="" class="event-popover" aria-label="Simple event editor">…</div>
       - unexpected value "PersonalTeam sync (renamed)Dec 21, 2026 2:00 PMEurope/BerlinDec 21, 2026 3:00 PMEurope/BerlinMore detailsEdit"
```

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-48296-osing-a-mode-starts-editing-chromium-retry1/trace.zip`
