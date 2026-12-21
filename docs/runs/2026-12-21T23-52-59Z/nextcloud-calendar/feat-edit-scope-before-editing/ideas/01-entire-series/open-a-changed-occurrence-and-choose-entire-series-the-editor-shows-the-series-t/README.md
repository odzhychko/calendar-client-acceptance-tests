[← All stories](../../../../../README.md)

# Open a changed occurrence and choose "entire series" — the editor shows the series' title and the first occurrence's date and time

✅ **passed** · 5.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/01-entire-series.spec.ts:113` · 01 Entire series

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Wed Dec 23 (at 16:00–17:00, title "Team sync (moved)"))

*Open Wednesday's "Team sync (moved)" and choose "Edit entire series" — the title is "Team sync", the start Monday at 2:00 PM*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync (moved)" on Wed Dec 23 and choose "Edit entire series"**

- ✓ Popover shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."
- ✓ Popover shows the title "Team sync"
- ✓ Popover shows the start date Mon Dec 21
- ✓ Popover shows the start time 14:00

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync (moved)" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync (moved)" on Wed Dec 23 and choose "Edit entire series"](02.jpg)
