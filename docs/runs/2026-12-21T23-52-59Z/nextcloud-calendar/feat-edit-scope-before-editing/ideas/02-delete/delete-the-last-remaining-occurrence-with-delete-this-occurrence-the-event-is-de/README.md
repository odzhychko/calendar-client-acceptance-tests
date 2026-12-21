[← All stories](../../../../../README.md)

# Delete the last remaining occurrence with "Delete this occurrence" — the event is deleted

✅ **passed** · 6.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/02-delete.spec.ts:86` · 02 Delete

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Tue Dec 22, at 14:00–15:00, deleted [Mon Dec 21]

*Open Tuesday's "Team sync", the only one left*

**1. Open the week of Tue Dec 22**

- ✓ User sees "Team sync" once

**2. Click "Team sync" on Tue Dec 22 in the grid**

*Click "Actions" → "Delete this occurrence" — it disappears*

**3. Delete with "Delete this occurrence" in the "Actions" menu**

- ✓ Popover is closed
- ✓ User does not see "Team sync"
- *No event without occurrences left behind*
- ✓ Server has no "Team sync"

## Screenshots

### 1. Open the week of Tue Dec 22

![Open the week of Tue Dec 22](01.jpg)

### 2. Click "Team sync" on Tue Dec 22 in the grid

![Click "Team sync" on Tue Dec 22 in the grid](02.jpg)

### 3. Delete with "Delete this occurrence" in the "Actions" menu

![Delete with "Delete this occurrence" in the "Actions" menu](03.jpg)
