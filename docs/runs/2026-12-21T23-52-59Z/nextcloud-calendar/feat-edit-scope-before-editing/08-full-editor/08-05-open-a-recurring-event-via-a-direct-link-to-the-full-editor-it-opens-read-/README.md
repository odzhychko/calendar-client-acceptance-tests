[← All stories](../../../../README.md)

# 08-05 Open a recurring event via a direct link to the full editor — it opens read-only with the "Edit" menu

✅ **passed** · 5.4s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/08-full-editor.spec.ts:142` · 08 Full editor

## Steps

**Setup**

- On the server, add "Team sync": daily Mon Dec 21–Fri Dec 25, at 14:00–15:00

**1. Open the link to the occurrence on Wed Dec 23 at 14:00**

- *Open the link to Wednesday's "Team sync" in the full editor — it opens read-only, with "Edit" in the header*
- ✓ Full editor shows "Team sync"
- ✓ Full editor shows the start Wed Dec 23 14:00
- ✓ Full editor has an "Edit" menu of edit modes
- ✓ Full editor only shows the event

*Click "Edit" — it offers the three edit modes*

**2. Open the "Edit" menu**

- ✓ Full editor offers "Edit this occurrence", "Edit this and future occurrences", "Edit entire series"

## Screenshots

### 1. Open the link to the occurrence on Wed Dec 23 at 14:00

![Open the link to the occurrence on Wed Dec 23 at 14:00](01.jpg)

### 2. Open the "Edit" menu

![Open the "Edit" menu](02.jpg)
