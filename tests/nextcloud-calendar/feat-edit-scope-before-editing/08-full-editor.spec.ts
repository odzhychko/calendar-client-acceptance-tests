import { test, todo } from "../fixtures.ts";

test.describe("08 Full editor", () => {
  todo(
    '08-01 With the simple editor turned off, open a recurring occurrence — the full editor opens read-only with an "Edit" menu in the header; choose a mode to start editing',
  );
  todo(
    "08-02 With the simple editor turned off, open a non-recurring event — the full editor opens editable straight away",
  );
  todo(
    '08-03 In the popover, choose a mode, then click "More details" — the full editor opens already in that mode',
  );
  todo(
    '08-04 In the popover\'s view mode, click "More details" on a recurring occurrence — the full editor opens read-only with the "Edit" menu',
  );
  todo(
    '08-05 Open a recurring event via a direct link to the full editor — it opens read-only with the "Edit" menu',
  );
});
