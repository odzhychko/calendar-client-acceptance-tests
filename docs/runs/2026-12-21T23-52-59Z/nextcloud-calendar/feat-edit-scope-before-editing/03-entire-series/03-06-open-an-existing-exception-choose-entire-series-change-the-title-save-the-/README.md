[← All stories](../../../../README.md)

# 03-06 Open an existing exception, choose "entire series", change the title, save — the series changes

✅ **passed** · 6.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/03-entire-series.spec.ts:195` · 03 Entire series

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00, changed (Thu Dec 24 (at 16:00–17:00, title "Team sync (moved)"))

*Open Thursday's "Team sync (moved)" and choose "Edit entire series" — the editor shows the series' title*

**1. Open the week of Thu Dec 24**

**2. Click "Team sync (moved)" on Thu Dec 24 and choose "Edit entire series"**

- ✓ Popover shows the hint "Changes apply to the entire series. Dates refer to the first occurrence."
- ✓ Popover shows the title "Team sync"

*Change the title to "Daily sync" and click "Update" — the popover closes*

**3. Set the title to "Daily sync"**

**4. Click "Update"**

- *Monday, Tuesday, Wednesday and Friday show "Daily sync"; Thursday keeps its own title (passing series changes on to changed occurrences is a follow-up of the PR)*
- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Daily sync" 14:00–15:00; Thu Dec 24 "Team sync (moved)" 16:00–17:00; nothing else
- ✓ Server has one "Daily sync" as added, except: title "Daily sync"

## Screenshots

### 1. Open the week of Thu Dec 24

![Open the week of Thu Dec 24](01.jpg)

### 2. Click "Team sync (moved)" on Thu Dec 24 and choose "Edit entire series"

![Click "Team sync (moved)" on Thu Dec 24 and choose "Edit entire series"](02.jpg)

### 3. Set the title to "Daily sync"

![Set the title to "Daily sync"](03.jpg)

### 4. Click "Update"

![Click "Update"](04.jpg)
