import { test, todo } from "../fixtures.ts";

test.describe("06 Delete", () => {
  todo(
    '06-01 Delete the first occurrence with "Delete this occurrence" — only that date disappears; the rest of the series remains',
  );
  todo(
    '06-02 Delete an existing exception with "Delete entire series" — the whole series is deleted',
  );
  todo(
    '06-03 Delete an existing exception with "Delete this occurrence" — only that occurrence is removed',
  );
  todo(
    '06-04 Delete a middle occurrence with "this occurrence", "this and future" and "entire series" — each removes exactly that scope',
  );
  todo(
    '06-05 Choose "entire series", change the title without saving, then delete "this occurrence" — the occurrence is removed and the title change is not saved',
  );
});
