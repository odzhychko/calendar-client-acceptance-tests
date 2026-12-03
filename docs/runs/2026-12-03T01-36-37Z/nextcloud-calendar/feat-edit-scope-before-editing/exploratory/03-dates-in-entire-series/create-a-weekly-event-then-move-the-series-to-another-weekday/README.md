[← All stories](../../../../../README.md)

# Create a weekly event, then move the series to another weekday

✅ **passed** · 10.3s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/exploratory/03-dates-in-entire-series.spec.ts:21` · 03 Dates in entire series

## 1. Click Wednesday 10:00 AM, enter the title "Planning", let it repeat every week and click "Save"

![Click Wednesday 10:00 AM, enter the title "Planning", let it repeat every week and click "Save"](01.jpg)

## 2. Open "Planning", choose "Edit entire series" and change the start date to Thursday — the repetition still says "Weekly on Wednesday"

![Open "Planning", choose "Edit entire series" and change the start date to Thursday — the repetition still says "Weekly on Wednesday"](02.jpg)

## 3. Click "Update" and reload the week — "Planning" is gone from this week: neither on Wednesday nor on Thursday

![Click "Update" and reload the week — "Planning" is gone from this week: neither on Wednesday nor on Thursday](03.jpg)

## 4. Go to next week — "Planning" is back on Wednesday, not on Thursday

![Go to next week — "Planning" is back on Wednesday, not on Thursday](04.jpg)
