[← All stories](../../../../../README.md)

# Choose "entire series" in the popover, change the title, click "More details" — the full editor keeps the mode and the new title

✅ **passed** · 7.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/07-more-details-drops-edit-mode.spec.ts:28` · 07 More details drops the edit mode

> **Known bug, probably new in the branch:** After choosing a mode in the popover, "More details" opens the full editor read-only and drops the changes made in the popover

## 1. Open Wednesday's "Team sync", choose "Edit entire series" and change the title to "Team sync (new format)"

![Open Wednesday's "Team sync", choose "Edit entire series" and change the title to "Team sync (new format)"](01.jpg)

## 2. Click "More details" — the full editor is in "entire series" and shows "Team sync (new format)"

![Click "More details" — the full editor is in "entire series" and shows "Team sync (new format)"](02.jpg)

## 3. Click "Update" — the editor closes; all five days show "Team sync (new format)"

![Click "Update" — the editor closes; all five days show "Team sync (new format)"](03.jpg)
