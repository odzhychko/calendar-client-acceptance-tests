[← All stories](../../../../../README.md)

# Choose "this and future" in the popover, click "More details", change the title and click "Update" — the series is split from that occurrence

✅ **passed** · 5.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/04-full-editor.spec.ts:10` · 04 Full editor

> **Known bug, probably new in the branch:** After choosing a mode in the popover, "More details" opens the full editor read-only and drops the changes made in the popover (see bugs/07)

## 1. Open Wednesday's "Team sync", choose "Edit this and future occurrences" and click "More details" — the full editor opens in that mode

![Open Wednesday's "Team sync", choose "Edit this and future occurrences" and click "More details" — the full editor opens in that mode](01.jpg)

## 2. Change the title to "Team sync (new format)" and click "Update" — Wednesday to Friday are "Team sync (new format)", Monday and Tuesday "Team sync"

![Change the title to "Team sync (new format)" and click "Update" — Wednesday to Friday are "Team sync (new format)", Monday and Tuesday "Team sync"](02.jpg)
