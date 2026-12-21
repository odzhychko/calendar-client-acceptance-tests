[← All stories](../../../../README.md)

# 01-03 Move a non-recurring event to a different calendar — it moves without duplicating

✅ **passed** · 9.7s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events.spec.ts:58` · 01 Non-recurring events

## Steps

**Setup**

- On the server, add the calendar "Work"
- On the server, add "Dentist": on Mon Dec 21, at 10:00–11:00

**1. Open the week of Mon Dec 21**

**2. Click "Dentist" in the grid**

- ✓ Popover shows the calendar "Personal"

**3. Click "Edit"**

**4. Choose the calendar "Work"**

- ✓ Popover shows the calendar "Work"

*Click "Update" — the popover closes; the grid shows the event once*

**5. Click "Update"**

- ✓ User sees the week: Mon Dec 21 "Dentist" 10:00–11:00; nothing else

*Open "Dentist" again — it is in "Work"*

**6. Click "Dentist" in the grid**

- ✓ Popover shows the calendar "Work"
- ✓ Server has no "Dentist"
- ✓ Server has one "Dentist" in "Work": on Mon Dec 21, at 10:00–11:00

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Dentist" in the grid

![Click "Dentist" in the grid](02.jpg)

### 3. Click "Edit"

![Click "Edit"](03.jpg)

### 4. Choose the calendar "Work"

![Choose the calendar "Work"](04.jpg)

### 5. Click "Update"

![Click "Update"](05.jpg)

### 6. Click "Dentist" in the grid

![Click "Dentist" in the grid](06.jpg)
