import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { LABEL, toDecision } from "./play";

test("the sample incident stays still while reading, returns to a silent title and does not change the seed", async ({ page }) => {
  await page.goto("/?briefing=meeting&seed=HOME");
  const effects = page.getByRole("button", { name: "Effects" });
  const music = page.getByRole("button", { name: "Music" });
  for (const button of [effects, music]) await expect(button).toHaveAttribute("aria-pressed", "false");
  await effects.click();
  await expect(effects).toHaveAttribute("aria-pressed", "true");
  await page.getByText("Try a crisis or news bulletin", { exact: true }).click();
  await page.getByRole("button", { name: "The incident", exact: true }).click();
  const clock = page.getByRole("img", { name: /Simulated clock/ });
  await expect(clock).toHaveAccessibleName(/6:00 remaining/);
  await page.getByText(/Read earlier decisions/).click();
  await expect(page.getByText(/A\. Voluntary incident-reporting/)).toBeVisible();
  await expect(clock).toHaveAccessibleName(/6:00 remaining/);
  await page.getByRole("button", { name: LABEL.continueToForecast }).click();
  await expect(clock).toHaveAccessibleName(/4:30 remaining/);
  await page.getByRole("button", { name: "Leave preview" }).click();
  await expect(effects).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#seed")).toHaveValue("HOME");
});

for (const withService of [true, false]) {
  test(`election preview mirrors the actual authentication option, prepared=${withService}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/?briefing=meeting");
    await page.getByText("Try a crisis or news bulletin", { exact: true }).click();
    await page.getByRole("button", { name: withService ? /Election with a/ : /Election without/ }).click();
    await page.getByText("Check what our service can do").click();
    await expect(page.getByText(withService ? /A fast result/ : /Unavailable. This needs/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await toDecision(page);
    await expect(page.locator("#choice-E")).toBeEnabled({ enabled: withService });
    if (!withService) {
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        const { violations } = await new AxeBuilder({ page }).include("#choice-E-detail").withRules(["color-contrast"]).analyze();
        expect(violations).toEqual([]);
      }
    }
  });
}

test("the graduate bulletin is optional, pausable and readable on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?briefing=meeting");
  await page.getByText("Try a crisis or news bulletin", { exact: true }).click();
  await page.getByRole("button", { name: "Graduate jobs bulletin" }).click();
  const item = page.getByRole("region", { name: "Graduate jobs bulletin" });
  await expect(item.getByRole("button", { name: "Play with voices" })).toBeVisible();
  await item.getByText("Read the illustrated transcript").click();
  await expect(item.getByText(/Where do I learn/)).toBeVisible();
  await item.getByRole("button", { name: "Captions only" }).click();
  await item.getByRole("button", { name: "Pause" }).click();
  await item.getByRole("button", { name: "Resume" }).click();
  await item.getByRole("button", { name: "Skip to end" }).click();
  await expect(item.getByRole("button", { name: "Replay with voices" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await item.getByRole("button", { name: "Replay with voices" }).click();
  await page.getByRole("button", { name: LABEL.continueToForecast }).click();
  await expect(item).toHaveCount(0);
});
