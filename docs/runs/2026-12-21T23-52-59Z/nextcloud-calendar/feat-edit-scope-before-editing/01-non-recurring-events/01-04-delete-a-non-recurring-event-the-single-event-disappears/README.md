[← All stories](../../../../README.md)

# 01-04 Delete a non-recurring event — the single event disappears

✅ **passed** · 8.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events.spec.ts:93` · 01 Non-recurring events

## Steps

**Setup**

- On the server, add "Dentist": on Mon Dec 21, at 10:00–11:00
- On the server, add "Gym": on Tue Dec 22, at 18:00–19:00

**1. Open the week of Mon Dec 21**

**2. Click "Dentist" in the grid**

**3. Delete with "Delete" in the "Actions" menu**

- ✓ Popover is closed
- ✓ User sees the week: Tue Dec 22 "Gym" 18:00–19:00; nothing else
- ✓ Server has no "Dentist"
- ✓ Server has one "Gym" as added

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Dentist" in the grid

![Click "Dentist" in the grid](02.jpg)

### 3. Delete with "Delete" in the "Actions" menu

![Delete with "Delete" in the "Actions" menu](03.jpg)
