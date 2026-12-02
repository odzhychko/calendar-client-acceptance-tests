import type { TestDetails } from "@playwright/test";

/**
 * Where a known bug probably comes from, judged by reading the code (not by
 * running the old code): "branch" if the branch under test probably introduced
 * it, "base" if its base branch (main) probably has it too.
 */
export type BugOrigin = "branch" | "base";

/** Annotation types, as Playwright's own reports show them */
export const BUG_ANNOTATIONS: Record<BugOrigin, string> = {
  branch: "Known bug, probably new in the branch",
  base: "Known bug, probably also on main",
};

/**
 * Details for a test that fails because of a known bug, e.g.
 * `test("…", knownBug("base", "Saving on leaving the editor never runs"), async () => …)`.
 * The story report groups the test by the bug's origin and shows the summary.
 */
export function knownBug(origin: BugOrigin, summary: string): TestDetails {
  return {
    annotation: { type: BUG_ANNOTATIONS[origin], description: summary },
  };
}

/** The known bug a test's annotations name, if any */
export function bugOf(
  annotations: { type: string; description?: string }[],
): { origin: BugOrigin; summary: string } | undefined {
  for (const origin of ["branch", "base"] as const) {
    const annotation = annotations.find(
      (a) => a.type === BUG_ANNOTATIONS[origin],
    );
    if (annotation) {
      return { origin, summary: annotation.description ?? "" };
    }
  }
  return undefined;
}
