import { expect, test } from "@playwright/test";
import { LABEL, playToDebrief, playTurn } from "./play";

// Apply the same document flag as pack-preview, leaving the production JS unchanged.
test.beforeEach(async ({ page }) => {
  await page.route(url => url.pathname === "/", async route => {
    const response = await route.fetch();
    const html = await response.text();
    await route.fulfill({ response, body: html.replace("<html ", "<html data-playtest ") });
  });
});

test("the player file fits a small phone and keeps the first stop separate from a later invitation", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/?facilitator=1&seed=SHOULD-NOT-PLAY");
  const start = page.getByRole("button", { name: LABEL.start });
  await expect(start).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await expect(start).toBeInViewport({ ratio: 1 });
  await expect(page.locator("#seed")).toHaveCount(0);
  await expect(page.getByText("Try a crisis or news bulletin")).toHaveCount(0);
  await start.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.locator("header").first()).not.toContainText("SHOULD-NOT-PLAY");
  await playTurn(page, { prefer: "B", stopAtPause: true });
  await page.getByRole("button", { name: "Stop here" }).press("Space");
  await expect(page.getByRole("heading", { name: "Thanks for playing" })).toBeVisible();
  await expect(page.getByTestId("world-link")).toHaveCount(0);
  await page.getByRole("button", { name: LABEL.keepGoing }).press("Enter");
  await expect(page.getByRole("region", { name: "Your previous decision" })).toContainText("Our buying rules");
});

test("a playtest never offers a world link and a blocked clipboard has a fallback", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
  await page.goto("/");
  await page.getByRole("button", { name: LABEL.start }).click();
  await playToDebrief(page);
  await expect(page.getByTestId("world-link")).toHaveCount(0);
  await page.getByRole("button", { name: "Copy run summary" }).click();
  await expect(page.getByText(/Copying is blocked/)).toBeVisible();
  await expect(page.getByLabel("Run summary", { exact: true })).toContainText("Seed code");
});
