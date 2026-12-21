[← All stories](../../../../../README.md)

# Non-recurring event: change the time and the location, save — both are saved

✅ **passed** · 4.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/06-general.spec.ts:69` · 06 General

## Steps

**Setup**

- On the server, add "Dentist": on Wed Dec 23, at 10:00–11:00

**1. Open the week of Wed Dec 23**

**2. Click "Dentist" on Wed Dec 23 and click "Edit"**

**3. Set the start time to 11:00**

**4. Set the location to "Main Street 1"**

*Click "Update" — the popover closes; "Dentist" is at 11:00 AM*

**5. Click "Update"**

- ✓ User sees the week: Wed Dec 23 "Dentist" 11:00–12:00; nothing else
- ✓ Server has one "Dentist" as added, except: at 11:00–12:00, location "Main Street 1"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Dentist" on Wed Dec 23 and click "Edit"

![Click "Dentist" on Wed Dec 23 and click "Edit"](02.jpg)

### 3. Set the start time to 11:00

![Set the start time to 11:00](03.jpg)

### 4. Set the location to "Main Street 1"

![Set the location to "Main Street 1"](04.jpg)

### 5. Click "Update"

![Click "Update"](05.jpg)
