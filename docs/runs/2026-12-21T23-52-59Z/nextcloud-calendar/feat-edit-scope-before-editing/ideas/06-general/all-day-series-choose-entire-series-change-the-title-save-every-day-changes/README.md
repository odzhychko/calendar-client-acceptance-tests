[← All stories](../../../../../README.md)

# All-day series: choose "entire series", change the title, save — every day changes

✅ **passed** · 4.9s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/06-general.spec.ts:41` · 06 General

## Steps

**Setup**

- On the server, add "Office day": daily Mon Dec 21–Fri Dec 25, at all day

*Open Wednesday's "Office day", choose "Edit entire series", change the title to "Remote day" and click "Update" — the popover closes*

**1. Open the week of Wed Dec 23**

**2. Click "Office day" on Wed Dec 23 and choose "Edit entire series"**

- ✓ Popover shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."

**3. Set the title to "Remote day"**

**4. Click "Update"**

- *Every day is "Remote day"*
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Remote day" all day; nothing else
- ✓ Server has no "Office day"
- ✓ Server has one "Remote day" as added, except: title "Remote day"

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Office day" on Wed Dec 23 and choose "Edit entire series"

![Click "Office day" on Wed Dec 23 and choose "Edit entire series"](02.jpg)

### 3. Set the title to "Remote day"

![Set the title to "Remote day"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
