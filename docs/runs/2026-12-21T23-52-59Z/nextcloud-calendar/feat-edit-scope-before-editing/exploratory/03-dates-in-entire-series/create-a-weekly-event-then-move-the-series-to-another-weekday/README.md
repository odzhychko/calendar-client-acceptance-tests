[← All stories](../../../../../README.md)

# Create a weekly event, then move the series to another weekday

✅ **passed** · 10.2s · `tests/nextcloud-calendar/feat-edit-scope-before-editing/exploratory/03-dates-in-entire-series.spec.ts:14` · 03 Dates in entire series

## Steps

**Setup**

- *An unrelated event, to tell when the grid has loaded*
- On the server, add "Lunch": on Tue Dec 22, at 12:00–13:00

**1. Open the week of Wed Dec 23**

**2. Click the empty grid on Wed Dec 23 at 10:00**

**3. Set the title to "Planning"**

**4. Repeat every week**

- ✓ Popover shows the recurrence "Weekly on Wednesday"

**5. Click "Save"**

- ✓ Popover is closed
- ✓ User sees "Planning"

*Open "Planning", choose "Edit entire series" and change the start date to Thursday — the repetition still says "Weekly on Wednesday"*

**6. Click "Planning" on Wed Dec 23 and choose "Edit entire series"**

**7. Set the start date to Thu Dec 24**

- ✓ Popover shows the start date Thu Dec 24
- ✓ Popover shows the recurrence "Weekly on Wednesday"

*Click "Update" and reload the week — "Planning" is gone from this week: neither on Wednesday nor on Thursday*

**8. Click "Update"**

**9. Open the week of Wed Dec 23**

- ✓ User sees "Lunch"

*Go to next week — "Planning" is back on Wednesday, not on Thursday*

**10. Open the week of Wed Dec 30**

- *Expected on Thursday: see bugs/01*
- ✓ User sees "Planning"
- ✓ Server has one "Planning": on Thu Dec 24, at 10:00, time zone Europe/Berlin

## Screenshots

### 1. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](01.jpg)

### 2. Click the empty grid on Wed Dec 23 at 10:00

![Click the empty grid on Wed Dec 23 at 10:00](02.jpg)

### 3. Set the title to "Planning"

![Set the title to "Planning"](03.jpg)

### 4. Repeat every week

![Repeat every week](04.jpg)

### 5. Click "Save"

![Click "Save"](05.jpg)

### 6. Click "Planning" on Wed Dec 23 and choose "Edit entire series"

![Click "Planning" on Wed Dec 23 and choose "Edit entire series"](06.jpg)

### 7. Set the start date to Thu Dec 24

![Set the start date to Thu Dec 24](07.jpg)

### 8. Click "Update"

![Click "Update"](08.jpg)

### 9. Open the week of Wed Dec 23

![Open the week of Wed Dec 23](09.jpg)

### 10. Open the week of Wed Dec 30

![Open the week of Wed Dec 30](10.jpg)
