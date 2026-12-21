[← All stories](../../../../../README.md)

# Move a series that ends on Friday to 3:00 PM in "entire series" — it still ends on Friday

✅ **passed** · 7.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time.spec.ts:183` · 02 Series moved to another time

> **Known bug, probably also on main:** Moving a series later keeps its end (UNTIL) at the old time, so its last occurrence is lost

## 1. Open Monday's "Team sync" — it repeats until Friday; choose "Edit entire series" and change the start time to 3:00 PM

![Open Monday's "Team sync" — it repeats until Friday; choose "Edit entire series" and change the start time to 3:00 PM](01.jpg)

## 2. Click "Update" — "Team sync" moves to 3:00 PM, Friday included

![Click "Update" — "Team sync" moves to 3:00 PM, Friday included](02.jpg)
