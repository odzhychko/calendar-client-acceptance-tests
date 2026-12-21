[← All stories](../../../../../README.md)

# Choose "Edit this occurrence", press Back, open the same occurrence again — choosing a mode starts editing

✅ **passed** · 5.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/04-edit-mode-kept-after-back.spec.ts:26` · 04 Edit mode kept after Back

> **Known bug, probably new in the branch:** After leaving the editor with Back, the chosen edit mode stays, so the same occurrence cannot be edited again

## 1. Open Wednesday's "Team sync" and choose "Edit this occurrence" — the popover is editing

![Open Wednesday's "Team sync" and choose "Edit this occurrence" — the popover is editing](01.jpg)

## 2. Press the browser's Back button without changing anything — the popover closes

![Press the browser's Back button without changing anything — the popover closes](02.jpg)

## 3. Open Wednesday's "Team sync" again and choose "Edit this occurrence" — the popover is editing again

![Open Wednesday's "Team sync" again and choose "Edit this occurrence" — the popover is editing again](03.jpg)
