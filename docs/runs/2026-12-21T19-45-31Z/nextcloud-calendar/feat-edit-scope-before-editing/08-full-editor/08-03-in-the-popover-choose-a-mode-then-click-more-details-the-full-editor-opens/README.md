[← All stories](../../../../README.md)

# 08-03 In the popover, choose a mode, then click "More details" — the full editor opens already in that mode

✅ **passed** · 8.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor.spec.ts:136` · 08 Full editor

> **Known bug, probably new in the branch:** After choosing a mode in the popover, "More details" opens the full editor read-only and drops the changes made in the popover (see bugs/07)

## 1. Open Wednesday's "Team sync" and choose "Edit entire series"

![Open Wednesday's "Team sync" and choose "Edit entire series"](01.jpg)

## 2. Click "More details" — the full editor opens editable, in "entire series"

![Click "More details" — the full editor opens editable, in "entire series"](02.jpg)

## 3. Set the location "Room 2" and click "Update" — the editor closes

![Set the location "Room 2" and click "Update" — the editor closes](03.jpg)

## 4. Open Thursday's "Team sync" — it is in "Room 2" too

![Open Thursday's "Team sync" — it is in "Room 2" too](04.jpg)
