[← All stories](../../../../README.md)

# 03-02 Choose "entire series" — the editor shows the series' first occurrence date, and the hint says dates refer to the first occurrence

✅ **passed** · 5.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series.spec.ts:34` · 03 Entire series

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Wednesday's "Team sync" and choose "Edit entire series" — the editor shows the first occurrence, on Monday, and says dates refer to it*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"**

- ✓ Popover shows the start date Mon Dec 21
- ✓ Popover shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit entire series"

![Click "Team sync" on Wed Dec 23 and choose "Edit entire series"](02.jpg)
