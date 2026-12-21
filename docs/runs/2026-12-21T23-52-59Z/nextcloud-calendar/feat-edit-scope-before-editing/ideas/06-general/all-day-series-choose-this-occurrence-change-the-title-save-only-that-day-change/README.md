[← All stories](../../../../../README.md)

# All-day series: choose "this occurrence", change the title, save — only that day changes

✅ **passed** · 7.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/06-general.spec.ts:6` · 06 General

## Steps

**Setup**

- On the server, add "Office day": daily Mon Dec 21–Fri Dec 25, at all day

*Open Wednesday's "Office day", choose "Edit this occurrence", change the title to "Remote day" and click "Update" — the popover closes*

**1. Open the week of Wed Dec 23**

**2. Click "Office day" on Wed Dec 23 and choose "Edit this occurrence"**

- ✓ Popover shows the hint "Changes apply to this occurrence only"

**3. Set the title to "Remote day"**

**4. Click "Update"**

- *Wednesday is "Remote day", the other days "Office day"*
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Office day" all day; Wed Dec 23 "Remote day" all day; nothing else
- *The changed occurrence is a whole day: a date without a time*
- ✓ Server has one "Office day" as added, except: changed (Wed Dec 23 (title "Remote day", at all day))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Office day" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Office day" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Set the title to "Remote day"

![Set the title to "Remote day"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
