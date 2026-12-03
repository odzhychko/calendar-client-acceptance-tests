[← All stories](../../../../../README.md)

# Move a series with a changed occurrence to 3:00 PM in "entire series" — the changed occurrence stays, without asking

❌ **failed** · 15.5s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time.spec.ts:40` · 02 Series moved to another time · retry 1

> **Known bug, probably new in the branch:** Moving a series to another time no longer moves its changed occurrences along, so saving asks to remove them

## 1. Open Monday's "Team sync" — Thursday's is "Team sync (moved)" at 4:00 PM; choose "Edit entire series" and change the start time to 3:00 PM

![Open Monday's "Team sync" — Thursday's is "Team sync (moved)" at 4:00 PM; choose "Edit entire series" and change the start time to 3:00 PM](01.jpg)

## ❌ Failed: Click "Update" — it saves without asking to remove changed occurrences

```
Error: expect(locator).toBeHidden() failed

Locator:  getByRole('dialog', { name: 'Remove modified occurrences?' })
Expected: hidden
Received: visible
Timeout:  5000ms

Call log:
  - Expect "toBeHidden" getByRole('dialog', { name: 'Remove modified occurrences?' }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Remove modified occurrences?' })
    2 × locator resolved to <div role="dialog" tabindex="-1" aria-modal="true" data-v-8a979e50="" data-v-adda232f="" data-v-40e65d36="" data-v-owner="244" aria-labelledby="nc-vue-20" aria-describedby="modal-description-nc-vue-30" class="dialog__modal modal-mask fade-enter-active fade-enter-to">…</div>
      - unexpected value "visible"
    11 × locator resolved to <div role="dialog" tabindex="-1" aria-modal="true" data-v-8a979e50="" data-v-adda232f="" data-v-40e65d36="" data-v-owner="244" aria-labelledby="nc-vue-20" class="dialog__modal modal-mask" aria-describedby="modal-description-nc-vue-30">…</div>
       - unexpected value "visible"
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-4a3e5-rrence-stays-without-asking-chromium-retry1/trace.zip`
