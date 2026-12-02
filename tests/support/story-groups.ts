// How the story report groups and orders the tests of a run. Specific to the
// suites so far: the spec files of a suite (tests/<client>/<suite>/NN-*.spec.ts)
// are the PR's testing checklist, its subfolders hold the other tests.

import type { BugOrigin } from "./known-bug.ts";

/** Where a test shows up in the report: block › group › subgroup */
export interface Placement {
  block: string;
  group: string;
  subgroup?: string;
}

const CHECKLIST = "PR testing checklist";
const BEYOND = "Beyond the checklist";
const BUGS: Record<BugOrigin, string> = {
  branch: "Bugs, probably new in the branch",
  base: "Bugs, probably also on main",
};
/** Groups of the tests in a suite's subfolders */
const FOLDERS: Record<string, string> = {
  bugs: "Bugs",
  ideas: "More cases",
  exploratory: "Exploratory sessions",
};

/** The order of the blocks, and of the groups beyond the checklist */
const ORDER = [
  CHECKLIST,
  BEYOND,
  BUGS.branch,
  BUGS.base,
  FOLDERS.bugs,
  FOLDERS.ideas,
  FOLDERS.exploratory,
];

/** Shown under the heading of each block and group */
export const INTROS: Record<string, string> = {
  [CHECKLIST]:
    "The testing checklist from the PR description, one test per item.",
  [BEYOND]:
    "Tests written while testing the branch. Where a bug comes from was judged by reading the code, not checked by running main.",
  [BUGS.branch]:
    "Bugs that the branch probably introduced. Each test fails until its bug is fixed.",
  [BUGS.base]:
    "Bugs found while testing the branch that main probably has too. Each test fails until its bug is fixed.",
  [FOLDERS.bugs]: "Bugs found while testing the branch, origin not judged.",
  [FOLDERS.ideas]:
    "More cases beyond the checklist, from ideas.md: they check what should work.",
  [FOLDERS.exploratory]:
    "Exploratory sessions: their stories show what was tried, and they check only what works.",
};

/**
 * Where a test shows up: checklist tests in their section; other tests with a
 * known bug in the group of its origin, the rest in the group of their folder.
 *
 * @param spec The spec file, relative to the test directory
 * @param describe The test's describe block, e.g. "01 Non-recurring events"
 */
export function place(
  spec: string,
  describe: string,
  bug: { origin: BugOrigin } | undefined,
): Placement {
  const folder = spec.split("/").at(-2) ?? "";
  const folderGroup = FOLDERS[folder];
  if (!folderGroup) {
    return { block: CHECKLIST, group: describe || spec };
  }
  if (bug) {
    return {
      block: BEYOND,
      group: BUGS[bug.origin],
      // Bugs shown by a test from another folder say where it is from
      subgroup:
        folder === "bugs" ? describe : `${folderGroup} › ${describe || spec}`,
    };
  }
  return { block: BEYOND, group: folderGroup, subgroup: describe || spec };
}

/** Whether a group holds the tests of known bugs, so its name says their origin */
export function isBugGroup(group: string): boolean {
  return Object.values(BUGS).includes(group);
}

/** Sort key of a placement: blocks first, then the groups beyond the checklist */
export function rank(placement: Placement): [number, number] {
  return [ORDER.indexOf(placement.block), ORDER.indexOf(placement.group)];
}
