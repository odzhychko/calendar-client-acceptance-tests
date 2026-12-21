import { test, type Page, type TestInfo } from "@playwright/test";

/** Name prefix of the screenshots that make up a test's story, see story-reporter.ts */
export const STORY_ATTACHMENT_PREFIX = "story ";

/** Title prefix of the steps that check something; the reporter shows a check mark instead */
export const CHECK_PREFIX = "Check: ";

interface Screenshots {
  count: number;
  /** The last UI action, whose screenshot is still to be taken */
  pending?: { page: Page; title: string };
}

const screenshots = new WeakMap<TestInfo, Screenshots>();

function stateOf(testInfo: TestInfo): Screenshots {
  let state = screenshots.get(testInfo);
  if (!state) {
    state = { count: 0 };
    screenshots.set(testInfo, state);
  }
  return state;
}

/**
 * Lets a test document itself as a story: after each UI action, a screenshot
 * attached to the test, named after the action, so the story reporter can
 * replay the test as a sequence of pictures.
 *
 * The screenshot is taken once the action's outcome shows: with
 * takeScreenshot() just before the next UI action, or when the test ends, so
 * the checks made after the action have passed, or the page shows why one
 * failed.
 */
export async function screenshotLater(
  page: Page,
  title: string,
): Promise<void> {
  await takeScreenshot();
  stateOf(test.info()).pending = { page, title };
}

/** Take the screenshot of the last UI action, if not taken yet */
export async function takeScreenshot(): Promise<void> {
  const testInfo = test.info();
  const state = stateOf(testInfo);
  const pending = state.pending;
  if (!pending) return;
  state.pending = undefined;
  // JPEG: published runs are committed, so keep them small
  const body = await pending.page
    .screenshot({
      type: "jpeg",
      quality: 80,
      animations: "disabled",
      caret: "hide",
    })
    // Not possible once the test timed out and the page is gone
    .catch(() => undefined);
  if (!body) return;
  const name = `${STORY_ATTACHMENT_PREFIX}${String(++state.count).padStart(2, "0")}: ${pending.title}`;
  await testInfo.attach(name, { body, contentType: "image/jpeg" });
}
