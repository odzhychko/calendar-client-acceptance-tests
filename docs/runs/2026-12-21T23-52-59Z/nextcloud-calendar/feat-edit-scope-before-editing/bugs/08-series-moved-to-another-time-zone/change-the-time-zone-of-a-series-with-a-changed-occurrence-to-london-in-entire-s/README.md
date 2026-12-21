[← All stories](../../../../../README.md)

# Change the time zone of a series with a changed occurrence to London in "entire series" — the changed occurrence stays, without asking

❌ **failed** · 14.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/08-series-moved-to-another-time-zone.spec.ts:26` · 08 Series moved to another time zone · retry 1

> **Known bug, probably new in the branch:** Changing the time zone of a series does not move its changed occurrences along, so saving asks to remove them

## Steps

**Setup**

- *At 14:00 Berlin time*
- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Thu Dec 24 (at 16:00–17:00, title "Team sync (moved)"))

*Open Wednesday's "Team sync", choose "Edit entire series" and change the time zone to London — the time stays 2:00 PM*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

**3. Set the time zone to London**

- ✓ Popover shows the start time 14:00

*Click "Update" — it saves without asking to remove changed occurrences, and the popover closes; the question would keep it open*

**4. Click "Update"** ❌

- ✕ Popover is closed

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the time zone to London

![Set the time zone to London](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)

## ❌ Failed: Popover is closed

```
Error: expect(locator).toBeHidden() failed

Locator:  getByRole('dialog', { name: 'Simple event editor' })
Expected: hidden
Received: visible
Timeout:  5000ms

Call log:
  - Expect "toBeHidden" getByRole('dialog', { name: 'Simple event editor' }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Simple event editor' })
    13 × locator resolved to <div tabindex="-1" role="dialog" aria-modal="true" data-v-1a27a24d="" class="event-popover" aria-label="Simple event editor">…</div>
       - unexpected value "visible"
```

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-fb428-rrence-stays-without-asking-chromium-retry1/trace.zip`
