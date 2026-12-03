[← All stories](../../../../README.md)

# 03-03 In "entire series", change the time, save — the whole series moves, past occurrences included, without any warning; an existing exception keeps its own time and title

❌ **failed** · 15.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series.spec.ts:111` · 03 Entire series · retry 1

> **Known bug, probably new in the branch:** Moving a series to another time no longer moves its changed occurrences along, so saving asks to remove them (see bugs/02)

## 1. Open Wednesday's "Team sync" and choose "Edit entire series"

![Open Wednesday's "Team sync" and choose "Edit entire series"](01.jpg)

## 2. Change the start time to 10:00

![Change the start time to 10:00](02.jpg)

## ❌ Failed: Click "Update" — it saves without any warning

```
Error: expect(locator).toBeHidden() failed

Locator:  getByRole('dialog', { name: 'Remove modified occurrences?' })
Expected: hidden
Received: visible
Timeout:  5000ms

Call log:
  - Expect "toBeHidden" getByRole('dialog', { name: 'Remove modified occurrences?' }) with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Remove modified occurrences?' })
    2 × locator resolved to <div role="dialog" tabindex="-1" aria-modal="true" data-v-8a979e50="" data-v-adda232f="" data-v-40e65d36="" data-v-owner="245" aria-labelledby="nc-vue-20" aria-describedby="modal-description-nc-vue-30" class="dialog__modal modal-mask fade-enter-active fade-enter-to">…</div>
      - unexpected value "visible"
    11 × locator resolved to <div role="dialog" tabindex="-1" aria-modal="true" data-v-8a979e50="" data-v-adda232f="" data-v-40e65d36="" data-v-owner="245" aria-labelledby="nc-vue-20" class="dialog__modal modal-mask" aria-describedby="modal-description-nc-vue-30">…</div>
       - unexpected value "visible"
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-94107-eeps-its-own-time-and-title-chromium-retry1/trace.zip`
