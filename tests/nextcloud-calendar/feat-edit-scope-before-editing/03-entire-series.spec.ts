import { test, todo } from "../fixtures.ts";

test.describe("03 Entire series", () => {
  todo(
    '03-01 Open a middle occurrence, choose "entire series", change a non-date property (e.g. location), save — the change applies to the whole series',
  );
  todo(
    '03-02 Choose "entire series" — the editor shows the series\' first occurrence date, and the hint says dates refer to the first occurrence',
  );
  todo(
    '03-03 In "entire series", change the time, save — the whole series moves, past occurrences included, without any warning; an existing exception keeps its own time and title',
  );
  todo(
    '03-04 In "entire series", change the recurrence so an existing exception no longer fits — "Remove modified occurrences?" appears; Cancel keeps the editor open with nothing saved; Save removes the exception',
  );
  todo(
    '03-05 Move the series to another calendar in "entire series" — the whole series moves, no duplicates left behind',
  );
  todo(
    '03-06 Open an existing exception, choose "entire series", change the title, save — the series changes',
  );
});
