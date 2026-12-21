[← All stories](../../../../../README.md)

# Move a series with a deleted occurrence to 3:00 PM in "entire series" — the deleted occurrence stays deleted

✅ **passed** · 7.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time.spec.ts:124` · 02 Series moved to another time

> **Known bug, probably also on main:** Moving a series to another time keeps its deleted occurrences (EXDATE) at the old time, so they come back

## 1. Open Monday's "Team sync" — Wednesday has none; choose "Edit entire series" and change the start time to 3:00 PM

![Open Monday's "Team sync" — Wednesday has none; choose "Edit entire series" and change the start time to 3:00 PM](01.jpg)

## 2. Click "Update" — "Team sync" moves to 3:00 PM; Wednesday stays free

![Click "Update" — "Team sync" moves to 3:00 PM; Wednesday stays free](02.jpg)
