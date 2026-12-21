[← All stories](../../../../../README.md)

# Choose "Edit this occurrence", press Back, open the same occurrence again — choosing a mode starts editing

❌ **failed** · 12.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/04-edit-mode-kept-after-back.spec.ts:35` · 04 Edit mode kept after Back · retry 1

> **Known bug, probably new in the branch:** After leaving the editor with Back, the chosen edit mode stays, so the same occurrence cannot be edited again

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Wednesday's "Team sync" and choose "Edit this occurrence" — the popover is editing*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"**

- ✓ Popover shows the hint "Changes apply to this occurrence only"

*Press the browser's Back button without changing anything — the popover closes*

**3. Press the browser's Back button**

- ✓ Popover is closed

*Open Wednesday's "Team sync" again and choose "Edit this occurrence" — the popover is editing again*

**4. Click "Team sync" on Wed Dec 23 in the grid**

**5. Choose "Edit this occurrence" in the "Edit" menu** ❌

- ✕ Popover shows the hint "Changes apply to this occurrence only"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Press the browser's Back button

![Press the browser's Back button](03.jpg)

### 4. Click "Team sync" on Wed Dec 23 in the grid

![Click "Team sync" on Wed Dec 23 in the grid](04.jpg)

### 5. Choose "Edit this occurrence" in the "Edit" menu

![Choose "Edit this occurrence" in the "Edit" menu](05.jpg)

## ❌ Failed: Popover shows the hint "Changes apply to this occurrence only"

```
Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__edit-mode')
Expected: "Changes apply to this occurrence only"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__edit-mode') with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Simple event editor' }).locator('.event-popover__edit-mode')
```

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-e49a7-osing-a-mode-starts-editing-chromium-retry1/trace.zip`
