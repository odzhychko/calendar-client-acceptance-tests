[← All stories](../../../../../README.md)

# Drag and resize occurrences of a recurring event, then rename the series

✅ **passed** · 11.7s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/exploratory/01-drag-and-resize.spec.ts:15` · 01 Drag and resize in the grid · retry 1

## 1. Drag Wednesday's "Team sync" to Thursday 4:00 PM — it moves, without asking which occurrences to change

![Drag Wednesday's "Team sync" to Thursday 4:00 PM — it moves, without asking which occurrences to change](01.jpg)

## 2. Drag the lower edge of Tuesday's "Team sync" to 4:00 PM — it ends at 4:00 PM, without asking

![Drag the lower edge of Tuesday's "Team sync" to 4:00 PM — it ends at 4:00 PM, without asking](02.jpg)

## 3. Open Tuesday's "Team sync" and click "Edit" — like any changed occurrence, it offers "this occurrence" and "entire series" only

![Open Tuesday's "Team sync" and click "Edit" — like any changed occurrence, it offers "this occurrence" and "entire series" only](03.jpg)

## 4. Choose "Edit entire series", change the title to "Daily sync" and click "Update" — the popover closes

![Choose "Edit entire series", change the title to "Daily sync" and click "Update" — the popover closes](04.jpg)

## 5. Monday, Thursday and Friday are "Daily sync"; the resized and the moved occurrence keep "Team sync"

![Monday, Thursday and Friday are "Daily sync"; the resized and the moved occurrence keep "Team sync"](05.jpg)
