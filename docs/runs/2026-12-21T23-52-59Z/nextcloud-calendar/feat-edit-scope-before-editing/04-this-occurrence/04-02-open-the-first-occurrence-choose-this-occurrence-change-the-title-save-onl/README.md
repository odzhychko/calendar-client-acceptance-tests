[← All stories](../../../../README.md)

# 04-02 Open the first occurrence, choose "this occurrence", change the title, save — only the first occurrence changes; the series keeps its start date

✅ **passed** · 6.7s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/04-this-occurrence.spec.ts:43` · 04 This occurrence

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Monday's "Team sync", the first occurrence, and choose "Edit this occurrence"*

**1. Open the week of Mon Dec 21**

**2. Click "Team sync" on Mon Dec 21 and choose "Edit this occurrence"**

*Change the title to "Kick-off" and click "Update" — the popover closes*

**3. Set the title to "Kick-off"**

**4. Click "Update"**

- *Monday shows "Kick-off" at 2:00 PM, Tuesday to Friday "Team sync"*
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Mon Dec 21 "Kick-off" 14:00–15:00; nothing else
- *The series still starts on Monday, the occurrence there is renamed*
- ✓ Server has one "Team sync" as added, except: changed (Mon Dec 21 14:00 (title "Kick-off"))

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Team sync" on Mon Dec 21 and choose "Edit this occurrence"

![Click "Team sync" on Mon Dec 21 and choose "Edit this occurrence"](02.jpg)

### 3. Set the title to "Kick-off"

![Set the title to "Kick-off"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
