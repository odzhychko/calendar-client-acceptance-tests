[← All stories](../../../../README.md)

# 06-01 Delete the first occurrence with "Delete this occurrence" — only that date disappears; the rest of the series remains

✅ **passed** · 5.8s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/06-delete.spec.ts:6` · 06 Delete

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Monday's "Team sync", the first occurrence*

**1. Open the week of Mon Dec 21**

**2. Click "Team sync" on Mon Dec 21 in the grid**

*Click "Actions" → "Delete this occurrence" — Monday's disappears, Tuesday to Friday remain*

**3. Delete with "Delete this occurrence" in the "Actions" menu**

- ✓ Popover is closed
- ✓ User sees the week: Tue Dec 22–Fri Dec 25 "Team sync" 14:00–15:00; nothing else
- ✓ Server has one "Team sync" as added, except: deleted [Mon Dec 21 14:00]

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Team sync" on Mon Dec 21 in the grid

![Click "Team sync" on Mon Dec 21 in the grid](02.jpg)

### 3. Delete with "Delete this occurrence" in the "Actions" menu

![Delete with "Delete this occurrence" in the "Actions" menu](03.jpg)
