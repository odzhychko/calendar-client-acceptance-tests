[← All stories](../../../../README.md)

# 01-02 Open an existing non-recurring event — the popover shows a plain "Edit" button; edit the title and save — it updates correctly

✅ **passed** · 9.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/01-non-recurring-events.spec.ts:29` · 01 Non-recurring events

## Steps

**Setup**

- On the server, add "Dentist": on Mon Dec 21, at 10:00–11:00

**1. Open the week of Mon Dec 21**

**2. Click "Dentist" in the grid**

- ✓ Popover has a plain "Edit" button, not a menu

*Click "Edit" — the editor opens directly*

**3. Click "Edit"**

- ✓ Popover is editing

*Change the title and click "Update" — the popover closes; the grid shows the new title*

**4. Set the title to "Dentist appointment"**

**5. Click "Update"**

- ✓ User sees the week: Mon Dec 21 "Dentist appointment" 10:00–11:00; nothing else
- *The event itself was renamed, not replaced by a new one*
- ✓ Server has no "Dentist"
- ✓ Server has one "Dentist appointment" as added, except: title "Dentist appointment"

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Dentist" in the grid

![Click "Dentist" in the grid](02.jpg)

### 3. Click "Edit"

![Click "Edit"](03.jpg)

### 4. Set the title to "Dentist appointment"

![Set the title to "Dentist appointment"](04.jpg)

### 5. Click "Update"

![Click "Update"](05.jpg)
