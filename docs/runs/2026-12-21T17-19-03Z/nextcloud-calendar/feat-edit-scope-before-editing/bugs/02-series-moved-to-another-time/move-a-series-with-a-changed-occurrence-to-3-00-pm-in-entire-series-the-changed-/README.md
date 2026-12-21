[← All stories](../../../../../README.md)

# Move a series with a changed occurrence to 3:00 PM in "entire series" — the changed occurrence stays, without asking

✅ **passed** · 9.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/bugs/02-series-moved-to-another-time.spec.ts:43` · 02 Series moved to another time

## 1. Open Monday's "Team sync" — Thursday's is "Team sync (moved)" at 4:00 PM; choose "Edit entire series" and change the start time to 3:00 PM

![Open Monday's "Team sync" — Thursday's is "Team sync (moved)" at 4:00 PM; choose "Edit entire series" and change the start time to 3:00 PM](01.jpg)

## 2. Click "Update" — it saves without asking to remove changed occurrences, and the popover closes

![Click "Update" — it saves without asking to remove changed occurrences, and the popover closes](02.jpg)

## 3. "Team sync" is at 3:00 PM; Thursday's "Team sync (moved)" keeps 4:00 PM

!["Team sync" is at 3:00 PM; Thursday's "Team sync (moved)" keeps 4:00 PM](03.jpg)
