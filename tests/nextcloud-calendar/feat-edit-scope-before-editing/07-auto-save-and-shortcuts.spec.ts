import { test, todo } from "../fixtures.ts";

test.describe("07 Auto-save and shortcuts", () => {
  todo(
    '07-01 Edit an occurrence in the popover (any mode), then click outside it — "Discard changes?" appears',
  );
  todo(
    "07-02 Edit an occurrence in the popover (any mode), then press the browser's Back button — the changes are saved in the chosen mode, without asking again",
  );
  todo(
    "07-03 Open event A, then event B; edit B, then press Back to return to A — B's changes are saved before A opens",
  );
  todo("07-04 In a recurring event, Ctrl+Enter saves in the chosen mode");
  todo(
    "07-05 After saving in the popover, it returns to view mode; choose a mode again (it can differ), edit, press Back — the changes are saved in the new mode",
  );
});
