[← All stories](../../../../../README.md)

# Choose "this occurrence" in the popover, click "More details", change the title and click "Update" — only that occurrence changes

✅ **passed** · 6.7s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/04-full-editor.spec.ts:63` · 04 Full editor

> **Known bug, probably new in the branch:** After choosing a mode in the popover, "More details" opens the full editor read-only and drops the changes made in the popover (see bugs/07)

## 1. Open Wednesday's "Team sync", choose "Edit this occurrence" and click "More details" — the full editor opens in that mode

![Open Wednesday's "Team sync", choose "Edit this occurrence" and click "More details" — the full editor opens in that mode](01.jpg)

## 2. Change the title to "Team sync (remote)" and click "Update" — Wednesday is "Team sync (remote)", the other days "Team sync"

![Change the title to "Team sync (remote)" and click "Update" — Wednesday is "Team sync (remote)", the other days "Team sync"](02.jpg)
