[← All stories](../../../../README.md)

# 01-01 Create a new event and save it — it appears correctly on the grid

✅ **passed** · 7.1s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events.spec.ts:6` · 01 Non-recurring events

## Steps

*Click this Wednesday at 11:00 — the editor for a new event opens*

**1. Open the week of Wed Dec 23**

**2. Click the empty grid on Wed Dec 23 at 11:00**

- ✓ Popover is editing

**3. Set the title to "Lunch"**

**4. Click "Save"**

- ✓ Popover is closed
- ✓ User sees the week: Wed Dec 23 "Lunch" 11:00–11:30; nothing else
- ✓ Server has one "Lunch": on Wed Dec 23, at 11:00–11:30, ends undefined, time zone Europe/Berlin

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click the empty grid on Wed Dec 23 at 11:00

![Click the empty grid on Wed Dec 23 at 11:00](02.jpg)

### 3. Set the title to "Lunch"

![Set the title to "Lunch"](03.jpg)

### 4. Click "Save"

![Click "Save"](04.jpg)
