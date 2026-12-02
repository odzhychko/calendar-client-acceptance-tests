[← All stories](../../../../README.md)

# 06-05 Choose "entire series", change the title without saving, then delete "this occurrence" — the occurrence is removed and the title change is not saved

✅ **passed** · 9.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/06-delete.spec.ts:307` · 06 Delete

## 1. Open "Team sync" this Wednesday, choose "Edit entire series" and change the title to "Weekly sync" without saving

![Open "Team sync" this Wednesday, choose "Edit entire series" and change the title to "Weekly sync" without saving](01.jpg)

## 2. Click "Actions" → "Delete this occurrence" — it disappears from the grid, without asking to discard changes

![Click "Actions" → "Delete this occurrence" — it disappears from the grid, without asking to discard changes](02.jpg)

## 3. Go to next week — the occurrence is still called "Team sync"

![Go to next week — the occurrence is still called "Team sync"](03.jpg)
