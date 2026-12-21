[← All stories](../../../../../README.md)

# Choose "this occurrence" in the popover, click "More details", change the title and click "Update" — only that occurrence changes

✅ **passed** · 7.0s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/ideas/04-full-editor.spec.ts:48` · 04 Full editor

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

*Open Wednesday's "Team sync", choose "Edit this occurrence" and click "More details" — the full editor opens in that mode*

**1. Open the week of Wed Dec 23**

**2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"**

**3. Click "More details"**

- ✓ Full editor shows the hint "Changes apply to this occurrence only"

*Change the title to "Team sync (remote)" and click "Update" — Wednesday is "Team sync (remote)", the other days "Team sync"*

**4. Set the title to "Team sync (remote)"**

**5. Click "Update"**

- ✓ User sees the week: Mon Dec 21–Fri Dec 25 "Team sync" 14:00–15:00; Wed Dec 23 "Team sync (remote)" 14:00–15:00; nothing else
- ✓ Server has one "Team sync" as added, except: changed (Wed Dec 23 14:00 (title "Team sync (remote)"))

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"

![Click "Team sync" on Wed Dec 23 and choose "Edit this occurrence"](02.jpg)

### 3. Click "More details"

![Click "More details"](03.jpg)

### 4. Set the title to "Team sync (remote)"

![Set the title to "Team sync (remote)"](04.jpg)

### 5. Click "Update"

![Click "Update"](05.jpg)
