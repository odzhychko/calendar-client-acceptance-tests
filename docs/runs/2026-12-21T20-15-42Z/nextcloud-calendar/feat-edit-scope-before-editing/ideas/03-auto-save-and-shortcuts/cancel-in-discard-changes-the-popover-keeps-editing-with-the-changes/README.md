[← All stories](../../../../../README.md)

# "Cancel" in "Discard changes?" — the popover keeps editing, with the changes

✅ **passed** · 7.6s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/03-auto-save-and-shortcuts.spec.ts:8` · 03 Auto-save and shortcuts

## 1. Open Wednesday's "Team sync", choose "Edit this occurrence", change the title to "Team sync (remote)" and click outside the popover — "Discard changes?" appears

![Open Wednesday's "Team sync", choose "Edit this occurrence", change the title to "Team sync (remote)" and click outside the popover — "Discard changes?" appears](01.jpg)

## 2. Click "Cancel" — the popover is still editing, with the new title

![Click "Cancel" — the popover is still editing, with the new title](02.jpg)

## 3. Click "Update" — the popover closes; Wednesday shows "Team sync (remote)"

![Click "Update" — the popover closes; Wednesday shows "Team sync (remote)"](03.jpg)
