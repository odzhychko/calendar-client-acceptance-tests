[← All stories](../../../../../README.md)

# Close the popover with Escape while choosing a mode and while editing

✅ **passed** · 10.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/exploratory/02-keyboard-and-closing.spec.ts:18` · 02 Keyboard and closing

## 1. Open Wednesday's "Team sync" and click "Edit" — the mode menu opens

![Open Wednesday's "Team sync" and click "Edit" — the mode menu opens](01.jpg)

## 2. Press Escape — the menu and the whole popover close

![Press Escape — the menu and the whole popover close](02.jpg)

## 3. Open it again and choose "Edit this occurrence" — the cursor is in the title; press Escape — nothing happens

![Open it again and choose "Edit this occurrence" — the cursor is in the title; press Escape — nothing happens](03.jpg)

## 4. Click the mode hint, so the cursor leaves the title, and press Escape — without changes, the popover closes

![Click the mode hint, so the cursor leaves the title, and press Escape — without changes, the popover closes](04.jpg)

## 5. Open it again, choose "Edit entire series", change the title to "Weekly sync", click the mode hint and press Escape — "Discard changes?" appears

![Open it again, choose "Edit entire series", change the title to "Weekly sync", click the mode hint and press Escape — "Discard changes?" appears](05.jpg)

## 6. Click "Discard" — the popover closes, every day still shows "Team sync"

![Click "Discard" — the popover closes, every day still shows "Team sync"](06.jpg)
