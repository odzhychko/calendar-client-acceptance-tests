import { test, todo } from "../fixtures.ts";

test.describe("04 This occurrence", () => {
  todo(
    '04-01 Open a middle occurrence, choose "this occurrence", change a property, save — only that occurrence changes',
  );
  todo(
    '04-02 Open the first occurrence, choose "this occurrence", change the title, save — only the first occurrence changes; the series keeps its start date',
  );
  todo(
    '04-03 In "this occurrence", the recurrence and calendar pickers are read-only',
  );
  todo(
    '04-04 Re-open an existing exception with "this occurrence", edit it again, save — just that exception updates',
  );
});
