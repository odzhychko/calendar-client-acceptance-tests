import { test, type Page, type TestInfo } from "@playwright/test";

/** Name prefix of the screenshots that make up a test's story, see story-reporter.ts */
export const STORY_ATTACHMENT_PREFIX = "story ";

/**
 * Lets a test document itself: every step is a Playwright step (shown in the HTML
 * report) followed by a screenshot attached to the test, so the test can be
 * replayed as a sequence of pictures by the story reporter.
 */
export class Story {
  private count = 0;

  constructor(
    private readonly page: Page,
    private readonly testInfo: TestInfo,
  ) {}

  /**
   * Run one step of the story and capture the page afterwards.
   * Phrase the title as what the user does or sees, e.g. 'Click "Edit" — the editor opens'.
   */
  async step<T>(title: string, body: () => Promise<T>): Promise<T> {
    return test.step(title, async () => {
      const result = await body();
      await this.capture(title);
      return result;
    });
  }

  private async capture(title: string): Promise<void> {
    const name = `${STORY_ATTACHMENT_PREFIX}${String(++this.count).padStart(2, "0")}: ${title}`;
    // JPEG: published runs are committed, so keep them small
    const body = await this.page.screenshot({
      type: "jpeg",
      quality: 80,
      animations: "disabled",
      caret: "hide",
    });
    await this.testInfo.attach(name, { body, contentType: "image/jpeg" });
  }
}
