[← All stories](../../../../README.md)

# 03-06 Open an existing exception, choose "entire series", change the title, save — the series changes

⏱️ **timedOut** · 31.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series.spec.ts:348` · 03 Entire series · retry 1

## 1. Open Thursday's "Team sync (moved)" and choose "Edit entire series" — the editor shows the series' title

![Open Thursday's "Team sync (moved)" and choose "Edit entire series" — the editor shows the series' title](01.jpg)

## 2. Change the title to "Daily sync" and click "Update"

![Change the title to "Daily sync" and click "Update"](02.jpg)

## ⏱️ Failed: Close the popover — Monday, Tuesday, Wednesday and Friday show "Daily sync"

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('dialog', { name: 'Simple event editor' }).getByRole('button', { name: 'Close', exact: true })
```

![Page at failure](failure.png)

Trace: `npx playwright show-trace test-results/nextcloud-calendar-feat-ed-521fd-e-save-—-the-series-changes-chromium-retry1/trace.zip`
