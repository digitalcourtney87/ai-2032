import { expect, test } from "@playwright/test";
import { LABEL, finishTurn, playTurn, toDecision } from "./play";

for (const [id, speaker, words] of [
  ["A", "Dr Maya Shah", "We asked companies"],
  ["B", "David Okafor", "Our buying rules"],
  ["C", "Amelia Chen", "We asked for checks"],
  ["D", "James Harcourt", "We backed the people"],
] as const) {
  test(`meeting reads confirmed January option ${id}, then returns to normal play`, async ({ page }) => {
    await page.goto("/?briefing=meeting&seed=DESK-1");
    await page.getByRole("button", { name: LABEL.start }).click();
    await toDecision(page, 35);
    await page.locator(id === "A" ? "#choice-B" : "#choice-A").check();
    const signed = await page.locator(`label[for="choice-${id}"]`).innerText();
    await finishTurn(page, { prefer: id, track: "Provenance infrastructure" });
    const record = page.getByRole("region", { name: "Your previous decision" });
    await expect(record).toContainText(speaker);
    await expect(record).toContainText(words);
    await record.getByText("Read your January 2027 decision").click();
    await expect(record.getByText(`Option ${signed}`)).toBeVisible();
    await playTurn(page);
    await expect(page.getByRole("heading", { name: "Who do you want to question?" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: LABEL.continueToForecast })).toBeVisible();
  });
}

test("question and compare on a phone without committing a forecast", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/?briefing=meeting");
  await page.getByRole("button", { name: LABEL.start }).click();
  const advisers = page.getByRole("region", { name: "Advisers" });
  const shah = advisers.getByRole("button", { name: /Maya Shah/ });
  await shah.focus();
  await page.keyboard.press("Space");
  await advisers.getByText("What would those reports tell us?").click();
  await expect(advisers.getByText(/compare what the software did/)).toBeVisible();
  await advisers.getByRole("button", { name: /James Harcourt/ }).click();
  await expect(advisers.getByRole("article")).toHaveCount(2);
  await advisers.getByRole("button", { name: /Amelia Chen/ }).click();
  await expect(shah).toHaveAttribute("aria-pressed", "false");
  await expect(advisers.getByRole("article")).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByText("Full briefing, options and evidence").click();
  await expect(page.getByRole("heading", { name: "Who backs what" })).toBeVisible();
  await page.getByRole("button", { name: LABEL.continueToForecast }).click();
  await expect(page.getByRole("slider")).toHaveValue("50");
});

test("the comparison switch restores the original briefing", async ({ page }) => {
  await page.goto("/?briefing=meeting");
  await page.getByRole("checkbox", { name: /Interactive briefings/ }).uncheck();
  await page.getByRole("button", { name: LABEL.start }).click();
  await expect(page.getByRole("heading", { name: "Who backs what" })).toBeVisible();
  await expect(page.getByText("Who do you want to question?")).toHaveCount(0);
});

test("the signed question follows the player through 2032 and opens the matching comparison", async ({ page }) => {
  await page.goto("/?briefing=meeting&seed=DESK-1");
  await expect(page.getByRole("region", { name: "Your appointment" })).toBeVisible();
  await page.getByRole("button", { name: LABEL.start }).click();
  await toDecision(page, 35);
  const keep = page.getByRole("checkbox", { name: "Keep this question for later" });
  await page.locator("#choice-B").check();
  await keep.check();
  await page.locator("#choice-A").check();
  await expect(keep).not.toBeChecked();
  await keep.check();
  await finishTurn(page, { prefer: "A", track: "Provenance infrastructure" });
  await toDecision(page, 35);
  await page.locator("#choice-A").check();
  await keep.check();
  await finishTurn(page, { prefer: "A", track: "Provenance infrastructure" });
  for (const track of ["Evaluation science", "Evaluation science", "Diplomacy", "Diplomacy", "Diplomacy"] as const) {
    await playTurn(page, { prefer: "A", track, forecast: 35 });
  }
  const notes = page.getByRole("complementary", { name: "Private questions" });
  await expect(notes).toContainText("stay silent");
  await expect(notes).toContainText("wider access");
  await expect(notes).not.toContainText("outside government");
  await playTurn(page, { prefer: "B" });
  await expect(page.getByRole("region", { name: "Your handover" })).toContainText("strict controls");
  await page.getByRole("button", { name: "Reconsider your September 2027 decision" }).click();
  await expect(page.locator("#what-if-decision")).toHaveValue("1");
  await expect(page.locator("#what-if-option")).toBeFocused();
});
