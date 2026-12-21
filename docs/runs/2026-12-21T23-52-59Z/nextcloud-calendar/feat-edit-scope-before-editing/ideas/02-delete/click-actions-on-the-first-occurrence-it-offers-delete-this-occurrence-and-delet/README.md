[← All stories](../../../../../README.md)

# Click "Actions" on the first occurrence — it offers "Delete this occurrence" and "Delete entire series" only

✅ **passed** · 4.9s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/02-delete.spec.ts:37` · 02 Delete

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Monday's "Team sync", the first occurrence, and click "Actions" — no "Delete this and future occurrences"*

**1. Open the week of Mon Dec 21**

**2. Click "Team sync" on Mon Dec 21 in the grid**

**3. Open the "Actions" menu**

- ✓ Popover offers "Delete this occurrence", "Delete entire series"

## Screenshots

### 1. Open the week of Mon Dec 21

![Open the week of Mon Dec 21](01.jpg)

### 2. Click "Team sync" on Mon Dec 21 in the grid

![Click "Team sync" on Mon Dec 21 in the grid](02.jpg)

### 3. Open the "Actions" menu

![Open the "Actions" menu](03.jpg)
