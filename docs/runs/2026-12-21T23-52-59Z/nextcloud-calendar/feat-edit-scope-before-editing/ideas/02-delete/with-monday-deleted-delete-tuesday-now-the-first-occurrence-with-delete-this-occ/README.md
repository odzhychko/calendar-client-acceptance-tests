[← All stories](../../../../../README.md)

# With Monday deleted, delete Tuesday, now the first occurrence, with "Delete this occurrence" — only Tuesday disappears

✅ **passed** · 6.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/02-delete.spec.ts:57` · 02 Delete

## Steps

**Setup**

- *Monday's occurrence was deleted, e.g. by another client*
- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, deleted [Mon Dec 21]

*Open Tuesday's "Team sync", now the first occurrence, and click "Actions" — it offers "Delete this occurrence"*

**1. Open the week of Tue Dec 22**

- ✓ User sees "Team sync" 4 times

**2. Click "Team sync" on Tue Dec 22 in the grid**

**3. Open the "Actions" menu**

- ✓ Popover offers "Delete this occurrence"

*Click "Delete this occurrence" — only Tuesday disappears; Wednesday to Friday remain*

**4. Choose "Delete this occurrence" in the "Actions" menu**

- ✓ Popover is closed
- ✓ User sees the week: Wed Dec 23–Fri Dec 25 "Team sync" 14:00–15:00; nothing else
- *The series is unchanged, with Monday and Tuesday deleted*
- ✓ Server has one "Team sync" as added, except: deleted [Mon Dec 21; Tue Dec 22]

## Screenshots

### 1. Open the week of Tue Dec 22

![Open the week of Tue Dec 22](01.jpg)

### 2. Click "Team sync" on Tue Dec 22 in the grid

![Click "Team sync" on Tue Dec 22 in the grid](02.jpg)

### 3. Open the "Actions" menu

![Open the "Actions" menu](03.jpg)

### 4. Choose "Delete this occurrence" in the "Actions" menu

![Choose "Delete this occurrence" in the "Actions" menu](04.jpg)
