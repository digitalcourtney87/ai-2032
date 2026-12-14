// Public-audience redesign (docs/ui-engagement-handoff.md, DECISIONS.md section F).
// New behaviour is tested here; the older gates keep their own spec files.

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { LABEL, finishTurn, openAllPanels, openPanel, playToDebrief, playTurn, playUntil, scenarioTitle, startGame, toDecision } from "./play";

// ---------------------------------------------------------------- the opening (dilemma first)

/** A phone, the reviewer's window and a laptop: the first decision must be on the first screen of each. */
const FIRST_SCREENS = [
  { width: 375, height: 667 },
  { width: 726, height: 900 },
  { width: 1280, height: 800 },
];

/** A facilitator's link with one edited probability (the same edit polish.spec.ts makes), so the title shows its notice. */
const FACILITATOR_LINK = "/?seed=WORKSHOP&cfg=eyJldmVudHMiOnsiaW5mcmEtYXR0YWNrIjp7IndoZW5UcnVlIjo5MH19fQ";

for (const viewport of FIRST_SCREENS) {
  test(`the first decision is on the first screen at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    for (const url of ["/", "/?seed=FRIEND-01", FACILITATOR_LINK]) {        // plain, a friend's link, a facilitator's link
      await page.goto(url);
      await page.evaluate(async () => { await document.fonts.ready; });     // measure the real type, not the fallback
      const box = await page.getByRole("button", { name: LABEL.start }).boundingBox();
      expect(box, url).not.toBeNull();
      expect(box!.y, `${url}: top of the button`).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height, `${url}: bottom of the button`).toBeLessThanOrEqual(viewport.height);
      expect(box!.x + box!.width, `${url}: right edge of the button`).toBeLessThanOrEqual(viewport.width);
    }
  });
}

test("the opening leads with the dilemma and counts the decisions from the content", async ({ page }) => {
  await startGame(page, "COUNT-1");                                         // the game's own count, from the header
  const total = /^Turn 1 of (\d+)/.exec(await page.getByText(/^Turn 1 of \d+/).innerText())?.[1];
  expect(total).toBeTruthy();

  await page.goto("/");
  await expect(page.getByText(/^AI could make us healthier, wealthier and safer\./)).toBeVisible();
  await expect(page.getByText(new RegExp(`^About 25 minutes for ${total} decisions\\.`))).toBeVisible();
  // One line per decision: the static list must change when the content does.
  await expect(page.getByRole("region", { name: "What you will face" }).getByRole("listitem")).toHaveCount(Number(total));
  await expect(page.getByText("The Frontier Technology Risk Unit and its advisers are fictional.")).toBeVisible();
});

test("the seed code waits in a disclosure, and the first decision plays the code it holds", async ({ page }) => {
  await page.goto("/");
  const seedField = page.getByLabel(/^Seed code/);
  await expect(seedField).toBeHidden();
  await page.getByText("Play the same world as a friend").click();
  await seedField.fill("FRIEND-02");
  await expect(seedField).toBeVisible();                                   // typing does not close the disclosure
  await page.getByRole("button", { name: LABEL.start }).click();
  await expect(page.getByRole("button", { name: LABEL.continueToForecast })).toBeVisible();
  expect(new URL(page.url()).searchParams.get("seed")).toBe("FRIEND-02");

  await page.goto("/?seed=FRIEND-01");                                     // a friend's link opens it, filled in
  await expect(seedField).toBeVisible();
  await expect(seedField).toHaveValue("FRIEND-01");
  await page.getByRole("button", { name: LABEL.start }).click();
  await expect(page.getByRole("button", { name: LABEL.continueToForecast })).toBeVisible();
  expect(new URL(page.url()).searchParams.get("seed")).toBe("FRIEND-01");
});

test("Play again brings focus back to the title heading", async ({ page }) => {
  const title = page.getByRole("heading", { level: 1, name: "AI 2032" });
  await page.goto("/");
  await page.evaluate(async () => { await document.fonts.ready; });        // React has rendered and run its effects
  await expect(title).toBeVisible();
  // A first visit leaves focus alone: focusing the h1 by script on load draws the focus ring round the name.
  expect(await page.evaluate(() => document.activeElement === document.body), "first visit: focus stays on the page").toBe(true);

  await startGame(page, "FOCUS-1");
  await playToDebrief(page);
  await page.getByRole("button", { name: /^Play (again|a new world)$/ }).click();   // Phase 13 renames it "Play a new world"
  await expect(title).toBeFocused();
});

// ---------------------------------------------------------------- print-production labels

/**
 * Width and state labels such as "720pt" or "48mm", and figure numbers such as "Fig. 01".
 * Case-insensitive: innerText applies CSS text-transform, so an uppercase label reads "FIG. 01".
 */
const PRINT_LABELS = [/\b\d+\s?(pt|mm)\b/i, /\bFig\.\s?\w+/i];

/**
 * Only rendered text counts: innerText skips hidden elements and closed disclosures.
 * Some plates have a figure number drawn into the artwork itself; those are pixels, not text.
 */
async function expectNoPrintLabels(page: Page, where: string) {
  const text = await page.locator("body").innerText();
  for (const pattern of PRINT_LABELS) expect(text, `${where} shows ${pattern}`).not.toMatch(pattern);
}

test("no screen shows print-production labels", async ({ page }) => {
  await page.goto("/?seed=LABELS-1");
  await expectNoPrintLabels(page, "title");

  await page.getByRole("button", { name: LABEL.start }).click();
  await expect(page.getByRole("button", { name: LABEL.continueToForecast })).toBeVisible();
  await expectNoPrintLabels(page, "briefing");

  await page.getByRole("button", { name: LABEL.continueToForecast }).click();
  await expect(page.getByRole("slider")).toBeVisible();
  await expectNoPrintLabels(page, "forecast");

  await page.getByRole("button", { name: LABEL.lockIn }).click();
  await expect(page.getByRole("group", { name: LABEL.decisionGroup })).toBeVisible();
  await expectNoPrintLabels(page, "decision");

  await page.locator('input[name="choice"]:enabled').first().check();
  await page.getByRole("button", { name: LABEL.confirm }).click();
  await expect(page.getByRole("group", { name: LABEL.investGroup })).toBeVisible();
  await expectNoPrintLabels(page, "investment");

  await page.locator('input[name="track"]:enabled').first().check();
  await page.getByRole("button", { name: LABEL.investIn }).click();
  await expect(page.getByRole("heading", { name: LABEL.newsHeading })).toBeVisible();
  await expectNoPrintLabels(page, "consequences");

  await startGame(page, "LABELS-1");                                         // the helpers play the rest
  await playToDebrief(page);
  await expectNoPrintLabels(page, "debrief");
});

// ---------------------------------------------------------------- readable labels

/** Every piece of rendered text, chart ticks included, whose computed size is under 12px (Tailwind's text-xs). */
async function expectNoTextUnder12px(page: Page, where: string) {
  const tiny = await page.evaluate(() => {
    const found: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const element = node.parentElement;
      const text = node.textContent?.trim();
      if (!text || !element || !element.checkVisibility()) continue;       // hidden, or inside a closed disclosure
      const box = element.getBoundingClientRect();
      if (box.bottom + window.scrollY <= 0) continue;                      // the chart library's measuring span, parked off the page
      const size = parseFloat(getComputedStyle(element).fontSize);
      if (size < 12) found.push(`${size}px "${text.slice(0, 40)}"`);
    }
    return found;
  });
  expect(tiny, `${where}: text under 12px`).toEqual([]);
}

test("no text in the game is smaller than 12px", async ({ page }) => {
  await page.goto("/?facilitator=1&seed=LABELS-1");                         // the facilitator panel sits on the title
  await page.getByText("Base odds of events").click();
  await expectNoTextUnder12px(page, "title and facilitator panel");

  await page.getByRole("button", { name: LABEL.start }).click();
  await page.getByText("Real-world evidence behind this fictional scenario").click();
  await expectNoTextUnder12px(page, "briefing with evidence open");

  await page.getByRole("button", { name: LABEL.continueToForecast }).click();
  await expect(page.getByRole("slider")).toBeVisible();
  await expectNoTextUnder12px(page, "forecast");

  await page.getByRole("button", { name: LABEL.lockIn }).click();
  await page.getByRole("button", { name: /^Commission analysis/ }).click();
  await expectNoTextUnder12px(page, "decision with analysis");

  await page.locator('input[name="choice"]:enabled').first().check();
  await page.getByRole("button", { name: LABEL.confirm }).click();
  await expect(page.getByRole("group", { name: LABEL.investGroup })).toBeVisible();
  await expectNoTextUnder12px(page, "investment");

  await page.locator('input[name="track"]:enabled').first().check();
  await page.getByRole("button", { name: LABEL.investIn }).click();
  await expect(page.getByRole("heading", { name: LABEL.newsHeading })).toBeVisible();
  await expectNoTextUnder12px(page, "consequences");

  await startGame(page, "LABELS-1");
  await playTurn(page);                                                     // turn 2's briefing lists what turn 1 told you
  await expectNoTextUnder12px(page, "second briefing");
  await playUntil(page, "The Election Recording");                          // a crisis turn shows the clock
  await expectNoTextUnder12px(page, "crisis briefing");
  await toDecision(page);
  await expectNoTextUnder12px(page, "crisis decision");
  await finishTurn(page);
  await playToDebrief(page);
  await expectNoTextUnder12px(page, "debrief");
});

test("the title screen has no steps rail", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "AI 2032" })).toBeVisible();
  await expect(page.getByRole("navigation")).toHaveCount(0);
});

// ---------------------------------------------------------------- sharing a link

/** The same words describe the page to search engines and to link previews in chat apps. */
const DESCRIPTION =
  "A browser game about the benefits and dangers of AI. Govern as a fictional UK official from 2027 to 2032 and see what might change your mind. About 25 minutes.";

test("a shared link carries a plain description for link previews", async ({ page }) => {
  await page.goto("/");
  const meta = (attribute: string) => page.locator(`head > meta[${attribute}]`);
  await expect(meta('name="description"')).toHaveAttribute("content", DESCRIPTION);
  await expect(meta('property="og:title"')).toHaveAttribute("content", "AI 2032");
  await expect(meta('property="og:description"')).toHaveAttribute("content", DESCRIPTION);
  await expect(meta('property="og:type"')).toHaveAttribute("content", "website");
});

// ---------------------------------------------------------------- Phase 10: briefing and forecast

test.describe("briefing and forecast", () => {
  const RECAP = "Look again at the briefing and your advisers";
  const COMPARE = "Compare with your advisers";

  const toForecast = async (page: Page) => {
    await page.getByRole("button", { name: LABEL.continueToForecast }).click();
    await expect(page.getByRole("slider")).toBeVisible();
  };

  /** The same bar as Phase 8's expectNoSeriousViolations in polish.spec.ts (DECISIONS B42): no violations at any impact, best-practice rules included. */
  const expectAxeClean = async (page: Page, where: string) => {
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(results.violations.map((v) => `${where}: ${v.impact} ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target}`)).toEqual([]);
  };

  test("each adviser says what they care about and what they back, and every open option shows who backs it", async ({ page }) => {
    await startGame(page, "BRIEF-1");
    const cards = page.getByRole("region", { name: "Advisers" }).getByRole("article");
    await expect(cards).toHaveCount(4);
    for (const card of await cards.all()) {
      await expect(card.getByRole("heading", { level: 3 })).toBeVisible();
      await expect(card).toContainText("Cares about:");
      await expect(card).toContainText(/Backs option [A-E]: /);
    }
    await expect(page.getByText("Adviser file")).toHaveCount(0);
    await expect(page.getByText(/Recommends option/)).toHaveCount(0);

    const split = page.getByRole("region", { name: "Who backs what" });
    await expect(split.getByRole("listitem")).toHaveCount(4);
    await expect(split.getByText(/^(Backed by .+|No adviser backs this option)\.$/)).toHaveCount(4);
    // The lever and the visible effects are on the decision step; the briefing no longer repeats them.
    await expect(page.getByText(/Convening and alliances/)).toHaveCount(0);

    await expect(page.getByRole("region", { name: "Assessment" }).getByRole("heading", { name: "What your analysts think" })).toBeVisible();
  });

  test("earlier reports are folded behind a count on the briefing", async ({ page }) => {
    await startGame(page, "BRIEF-2");
    await playTurn(page);
    const summary = page.getByText(/^What you have been told so far \(\d+ reports?\)$/);
    await expect(summary).toBeVisible();
    await expect(page.getByText(/Turn 1 · Briefing assessment/i)).toBeHidden();
    await summary.click();
    await expect(page.getByText(/Turn 1 · Briefing assessment/i)).toBeVisible();
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await expectAxeClean(page, `briefing with earlier reports open (${colorScheme})`);
    }
  });

  test("the advisers' estimates stay hidden until the player compares, then sit on the slider's own scale", async ({ page }) => {
    await startGame(page, "FORECAST-1");
    await toForecast(page);
    await expect(page.getByRole("heading", { level: 2, name: "How likely do you think this is?" })).toBeVisible();
    await expect(page.getByText("We will find out by December 2029.")).toBeVisible();
    await expect(page.getByTestId("adviser-mark")).toHaveCount(0);
    await expect(page.getByText(/^You said/)).toHaveCount(0);

    const slider = page.getByRole("slider");
    await slider.fill("35");
    await expect(slider).toHaveAttribute("aria-valuetext", "35%, unlikely");

    const compare = page.getByRole("button", { name: COMPARE });
    await expect(compare).toHaveAttribute("aria-expanded", "false");
    await compare.click();
    await expect(compare).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByTestId("adviser-mark")).toHaveCount(4);
    await expect(page.getByText(/^You said 35%\. Your advisers (range from \d+% to \d+%|all say \d+%)\.$/)).toBeVisible();
    const estimates = page.getByRole("list", { name: "Your advisers’ estimates" }).getByRole("listitem");
    await expect(estimates).toHaveCount(4);

    // A mark sits where the thumb's centre would be: pressing the track under a mark sets that estimate.
    const first = Number((await estimates.first().innerText()).match(/(\d+)%/)![1]);
    const mark = (await page.getByTestId("adviser-mark").first().boundingBox())!;
    const track = (await slider.boundingBox())!;
    await slider.click({ position: { x: mark.x + mark.width / 2 - track.x, y: track.height / 2 } });
    expect(Math.abs(Number(await slider.inputValue()) - first)).toBeLessThanOrEqual(1);

    // Moving the slider afterwards changes the forecast, not what the player first said.
    await slider.fill("60");
    await expect(page.getByText(/^You said 35%\./)).toBeVisible();
    await page.getByRole("button", { name: "Lock in 60%" }).click();
    await expect(page.getByRole("group", { name: LABEL.decisionGroup })).toBeVisible();
  });

  test("Lock in works without comparing", async ({ page }) => {
    await startGame(page, "FORECAST-2");
    await toForecast(page);
    await page.getByRole("slider").fill("70");
    await page.getByRole("button", { name: "Lock in 70%" }).click();
    await expect(page.getByRole("group", { name: LABEL.decisionGroup })).toBeVisible();
  });

  test("by keyboard: the slider comes first after the title, then Compare, then Lock in", async ({ page }) => {
    await startGame(page, "FORECAST-KEYS");
    await toForecast(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("slider")).toBeFocused();
    for (let i = 0; i < 15; i++) await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("slider")).toHaveAttribute("aria-valuetext", "35%, unlikely");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: COMPARE })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("adviser-mark")).toHaveCount(4);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Lock in 35%" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("group", { name: LABEL.decisionGroup })).toBeVisible();
  });

  test("comparing before moving the slider does not claim a guess", async ({ page }) => {
    await startGame(page, "FORECAST-3");
    await toForecast(page);
    await page.getByRole("button", { name: COMPARE }).click();
    await expect(page.getByText(/^Under this game's assumptions, these are your advisers' own estimates/)).toBeVisible();
    await expect(page.getByText(/^You compared before moving the slider\. Your advisers (range from \d+% to \d+%|all say \d+%)\.$/)).toBeVisible();
    await expect(page.getByText(/^You said/)).toHaveCount(0);
    // Moving the slider afterwards does not rewrite what the player had done when they compared.
    await page.getByRole("slider").fill("40");
    await expect(page.getByText(/^You compared before moving the slider\./)).toBeVisible();
    await expect(page.getByRole("button", { name: "Lock in 40%" })).toBeVisible();
  });

  test("the final question says the game settles it", async ({ page }) => {
    await startGame(page, "FINAL-Q");
    await playUntil(page, "The 2032 Threshold");
    await toForecast(page);
    await expect(page.getByText(/^We would only find out by October 2034, after the game ends/)).toBeVisible();
  });

  test("in forced colours the track and the marks' stems are still drawn", async ({ page }) => {
    await startGame(page, "FORCED-1");
    await toForecast(page);
    const slider = page.getByRole("slider");
    await slider.fill("0"); // the thumb sits at the left end, clear of the stretch of track checked below
    await page.getByRole("button", { name: COMPARE }).click();
    await page.emulateMedia({ forcedColors: "active" });
    await slider.scrollIntoViewIfNeeded();

    // Each check photographs a small area, hides the element, and photographs it again.
    // Identical pictures mean forced colours had already painted the element out.
    const drawn = async (element: Locator, clip: { x: number; y: number; width: number; height: number }) => {
      const shown = await page.screenshot({ clip });
      await element.evaluate((node) => { (node as HTMLElement).style.visibility = "hidden"; });
      const hidden = await page.screenshot({ clip });
      await element.evaluate((node) => { (node as HTMLElement).style.visibility = ""; });
      return !shown.equals(hidden);
    };
    const track = (await slider.boundingBox())!;
    // By id, not by role: a role locator no longer finds the slider once it is hidden.
    expect(await drawn(page.locator("#forecast"), { x: track.x + track.width * 0.6, y: track.y + track.height / 2 - 4, width: track.width * 0.3, height: 8 })).toBe(true);
    const stem = page.getByTestId("adviser-mark").first().locator(":scope > span").last();
    const stemBox = (await stem.boundingBox())!;
    expect(await drawn(stem, { x: stemBox.x - 1, y: stemBox.y, width: stemBox.width + 2, height: stemBox.height })).toBe(true);
  });

  test("the briefing can be read again, folded, on the forecast and decision steps", async ({ page }) => {
    await startGame(page, "RECAP-1");
    const stances = await page.getByRole("region", { name: "Advisers" }).locator("article blockquote").allInnerTexts();
    expect(stances).toHaveLength(4);

    await toForecast(page);
    const recap = page.locator("#briefing-recap");
    await expect(recap).not.toHaveAttribute("open");
    await recap.getByText(RECAP).click();
    await expect(recap.locator("article blockquote")).toHaveText(stances);
    await expect(recap.getByText(/Puts the chance at \d+%/)).toHaveCount(0); // no estimates before the player's own forecast
    await expect(recap.getByText(/^Under this game’s assumptions, these are their forecasts for this turn’s question: /)).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("region", { name: "Assessment" })).toHaveCount(1);

    await page.getByRole("button", { name: LABEL.lockIn }).click();
    await expect(page.getByRole("group", { name: LABEL.decisionGroup })).toBeVisible();
    await expect(recap).not.toHaveAttribute("open"); // a new step, so a new, folded recap
    await recap.getByText(RECAP).click();
    await expect(recap.locator("article blockquote")).toHaveText(stances);
    await expect(recap.getByText(/Puts the chance at \d+%/)).toHaveCount(4); // the forecast is locked now
    await expect(recap.getByText(/^Under this game’s assumptions, these are their forecasts for this turn’s question: /)).toBeVisible(); // what the chance is of
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });

  test("nothing scrolls sideways on a phone with the estimates or the recap open", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await startGame(page, "PHONE-FORECAST");
    await toForecast(page);
    await page.getByRole("button", { name: COMPARE }).click();
    await page.getByText(RECAP).click();
    expect(await overflow(), "forecast with the estimates and the recap open").toBeLessThanOrEqual(0);

    // The decision step with the recap open adds the split, four cards and their estimates.
    await page.getByRole("button", { name: LABEL.lockIn }).click();
    await expect(page.getByRole("group", { name: LABEL.decisionGroup })).toBeVisible();
    await page.getByText(RECAP).click();
    await expect(page.locator("#briefing-recap")).toHaveAttribute("open", "");
    expect(await overflow(), "decision with the recap open").toBeLessThanOrEqual(0);
  });

  test("the rail's past Briefing step opens the folded briefing", async ({ page }) => {
    await startGame(page, "RECAP-2");
    const rail = page.getByRole("navigation", { name: "Steps in this turn" });
    await expect(rail.getByRole("link")).toHaveCount(0); // nothing to go back to on the briefing itself

    await toForecast(page);
    const link = rail.getByRole("link", { name: /Briefing/ });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(24); // WCAG 2.2 target size
    await link.click();
    await expect(page.locator("#briefing-recap")).toHaveAttribute("open", "");
    await expect(page.locator("#briefing-recap > summary")).toBeFocused();

    await page.getByRole("button", { name: LABEL.lockIn }).click();
    await expect(page.getByRole("group", { name: LABEL.decisionGroup })).toBeVisible();
    await rail.getByRole("link", { name: /Briefing/ }).click();
    await expect(page.locator("#briefing-recap")).toHaveAttribute("open", "");
    await expect(page.locator("#briefing-recap > summary")).toBeFocused();
    // The skip link leads to the step itself, which on this step is not the briefing.
    await expect(page.getByRole("link", { name: "Skip to the main content" })).toHaveCount(1);
  });
});

// ---------------------------------------------------------------- Phase 11: decision, investment and consequences

/** True when `a` comes before `b` in document order (reading and tab order). */
async function precedes(a: Locator, b: Locator): Promise<boolean> {
  const other = await b.elementHandle();
  return a.evaluate((el, node) => Boolean(el.compareDocumentPosition(node as Node) & Node.DOCUMENT_POSITION_FOLLOWING), other);
}

test.describe("decision, investment and consequences", () => {
  test("choosing an option previews the Political Capital it would leave", async ({ page }) => {
    await startGame(page, "PREVIEW-E2E");
    await toDecision(page);
    await expect(page.getByText("Choose an option to see what it would cost.")).toBeVisible();
    const capital = Number((await page.getByLabel(/^\d+ Political Capital$/).getAttribute("aria-label"))!.split(" ")[0]);
    const option = page.locator('input[name="choice"]:enabled').first();
    const id = (await option.getAttribute("id"))!.replace("choice-", "");
    const cost = Number(/Cost:\s*(\d+) Political Capital/.exec(await page.locator(`#choice-${id}-detail`).innerText())![1]);

    await option.check();
    await expect(page.getByText(`Option ${id}: Political Capital ${capital} → ${capital - cost} (costs ${cost}).`)).toBeVisible();
    await expect(page.getByRole("heading", { name: `If you choose option ${id}` })).toBeVisible();
    await expect(page.getByText("plans do not always work out", { exact: false })).toBeVisible();
    await expect(page.getByRole("button", { name: `Confirm option ${id}` })).toBeEnabled();
  });

  test("on a desktop, the Political Capital an option would leave is in view as soon as it is picked", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await startGame(page, "PREVIEW-DESKTOP");
    await toDecision(page);
    await page.locator('input[name="choice"]:enabled').first().check();
    await expect(page.getByText(/^Option [A-E]: Political Capital \d+ → \d+/)).toBeInViewport();
    await expect(page.getByRole("button", { name: LABEL.confirm })).toBeInViewport();
  });

  test("the investment ladder spells out this turn's level change", async ({ page }) => {
    await startGame(page, "LADDER-E2E");
    await toDecision(page);
    await page.locator('input[name="choice"]:enabled').first().check();
    await page.getByRole("button", { name: LABEL.confirm }).click();
    await expect(page.getByRole("group", { name: LABEL.investGroup })).toBeVisible();
    await expect(page.getByText(/^This turn: level/)).toHaveCount(0);

    await page.getByRole("radio", { name: /^Evaluation science/ }).check();
    await expect(page.getByText("This turn: level 0 → 1. Takes effect when the turn ends.")).toBeVisible();
    await expect(page.getByText("Bonus per level: State Capacity +4")).toBeVisible();
    await expect(page.getByText("A government incident-response model in an unscheduled crisis")).toBeVisible();
    await expect(page.getByText("(still ahead)").first()).toBeVisible();
  });

  test("on a phone, the news screen puts your decision and the measured changes before Next briefing", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await startGame(page, "NEWS-E2E");
    await toDecision(page);
    await page.locator("#choice-A").check();
    await page.getByRole("button", { name: LABEL.confirm }).click();
    await page.locator('input[name="track"]:enabled').first().check();
    await page.getByRole("button", { name: LABEL.investIn }).click();

    await expect(page.getByRole("heading", { name: LABEL.newsHeading })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Your decision" })).toBeVisible();
    await expect(page.getByText(/^You chose option A: /)).toBeVisible();
    const next = page.getByRole("button", { name: LABEL.next });
    const firstChange = page.getByText(/^(National Security|Economy|Public Trust|Innovation|Social Stability): \d+ → \d+ \([+−]\d+\)$/).first();
    expect(await precedes(page.getByRole("heading", { name: "What you can measure now" }), next)).toBe(true);
    expect(await precedes(firstChange, next)).toBe(true);
    await expect(page.getByText("shown beside this page", { exact: false })).toHaveCount(0);
  });

  test("no band width or odds figure appears on the decision, investment or news screens", async ({ page }) => {
    const clean = async (where: string, scope: Locator) => {
      const text = await scope.innerText();
      expect(text, where).not.toContain("halfWidth");
      expect(text, where).not.toMatch(/\d\s?%/);
    };
    await startGame(page, "NO-LEAK-E2E");
    await toDecision(page, 35);
    await page.locator('input[name="choice"]:enabled').first().check();
    await clean("the options", page.getByRole("group", { name: LABEL.decisionGroup }));
    await clean("the preview", page.getByRole("region", { name: /^If you choose option/ }));
    await page.getByRole("button", { name: LABEL.confirm }).click();
    await page.getByRole("radio", { name: /^Diplomacy/ }).check();
    await clean("the ladder", page.getByRole("group", { name: LABEL.investGroup }));
    await page.getByRole("button", { name: LABEL.investIn }).click();

    await expect(page.getByRole("heading", { name: LABEL.newsHeading })).toBeVisible();
    for (const name of ["Your decision", LABEL.newsHeading, "What you can measure now"]) await clean(name, page.getByRole("region", { name }));
    // The only percentage on the news screen is the player's own forecast.
    expect((await page.getByRole("region", { name: "Still unknown" }).innerText()).match(/\d+%/g)).toEqual(["35%"]);
  });
});

// ---------------------------------------------------------------- Phase 12: the first-decision pause (the five-minute taster)

test("the first-decision pause appears exactly once, after turn 1 only", async ({ page }) => {
  await startGame(page, "PAUSE-ONCE");
  const keepGoing = page.getByRole("button", { name: LABEL.keepGoing });
  const pausedAfter: number[] = [];
  for (let turn = 1; turn <= 8; turn++) {
    await playTurn(page, { stopAtPause: true });
    if (await keepGoing.isVisible()) {
      pausedAfter.push(turn);
      await keepGoing.click();
    }
  }
  await expect(page.getByTestId("debrief")).toBeVisible();
  expect(pausedAfter).toEqual([1]);
});

test("the pause puts Keep going first, recaps turn 1 from what the player saw, and Keep going lands on turn 2's briefing", async ({ page }) => {
  await startGame(page, "PAUSE-KEEP");
  expect(await scenarioTitle(page)).toBe("The Attribution Gap");
  await toDecision(page, 35);
  expect(await finishTurn(page, { prefer: "B", stopAtPause: true })).toBe("B");

  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText(LABEL.pauseHeading);
  await expect(heading).toBeFocused();
  expect(await page.locator("main").getByRole("heading", { level: 2 }).allInnerTexts()).toEqual([
    "What happens next",
    "Your choice, and who backed each option",
    "Think it over",
  ]);
  await expect(page.getByText("Keep going: 7 more decisions, about 20 minutes, then your debrief.")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: LABEL.keepGoing })).toBeFocused();         // the first control after the heading

  // Every option alike, each with its backers; the player's own marked in words, not by colour alone.
  await expect(page.getByText("Option B (your choice).")).toBeVisible();
  await expect(page.getByText("Set security standards for AI agents bought by government.")).toBeVisible();
  await expect(page.getByText("No adviser backs this option.")).toBeVisible();
  await expect(page.getByText("Backed by Dr Maya Shah and Amelia Chen.")).toBeVisible();
  // Turn 1's question and forecast, read from the snapshot: the live view has already moved on to turn 2.
  await expect(page.getByText("What is the chance that an attack using AI will disrupt critical UK infrastructure by the end of 2029?")).toBeVisible();
  await expect(page.getByText("You said 35%.")).toBeVisible();
  await expect(page.getByText("What would you need to see to move your forecast up or down?")).toBeVisible();

  await page.getByRole("button", { name: LABEL.keepGoing }).click();
  await expect(page.getByRole("button", { name: LABEL.continueToForecast })).toBeVisible();
  await expect(heading).toHaveText("The Open-Weight Release");
  await expect(heading).toBeFocused();
  await expect(page.getByText(/Turn 2 of 8/)).toBeVisible();
  await expect(page.locator('[aria-current="step"]')).toHaveText(/Briefing/);           // the pause did not move the next turn's rail
});

test("on a small phone, Keep going is inside the first screen of the pause", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await startGame(page, "PAUSE-FOLD");
  await playTurn(page, { stopAtPause: true });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(LABEL.pauseHeading);
  const box = await page.getByRole("button", { name: LABEL.keepGoing }).boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(667);
});

async function runSummaryJson(page: Page): Promise<string> {
  await page.getByRole("button", { name: "Show as JSON" }).click();
  return page.getByLabel("Run summary", { exact: true }).innerText();
}

test("Stop here offers a link to this world that keeps the edits, drops facilitator mode and sends nothing", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/?facilitator=1&seed=PAUSE-LINK");
  await page.getByText("Base odds of events").click();
  await page.locator("#event-infra-attack-whenTrue").fill("90");
  await expect(page.getByText(/1 number edited/)).toBeVisible();
  const participant = await page.getByTestId("participant-link").innerText();
  expect(new URL(participant).searchParams.get("cfg")).toBeTruthy();
  await page.goto(participant);
  await page.getByRole("button", { name: LABEL.start }).click();
  await playTurn(page, { stopAtPause: true });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(LABEL.pauseHeading);

  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  const stop = page.getByRole("button", { name: "Stop here" });
  await expect(stop).toHaveAttribute("aria-expanded", "false");
  await stop.click();
  await expect(stop).toHaveAttribute("aria-expanded", "true");
  const link = new URL(await page.getByTestId("world-link").innerText());
  expect(link.searchParams.get("seed")).toBe("PAUSE-LINK");
  expect(link.searchParams.get("cfg")).toBe(new URL(participant).searchParams.get("cfg"));
  expect(link.searchParams.has("facilitator")).toBe(false);
  await expect(page.getByText(/It is not saved progress/)).toBeVisible();

  await page.getByRole("button", { name: "Copy link to this world" }).click();
  await expect(page.getByText("Link copied.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link.toString());
  expect(requests).toEqual([]);                                                  // nothing was fetched or sent, not even from this site

  await expect(page.getByText("Back to the start opens the title page with a new world.")).toBeVisible();
  await page.getByRole("button", { name: "Back to the start" }).click();
  await expect(page.getByRole("button", { name: LABEL.start })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();         // a step change: focus on the title's h1
  const url = new URL(page.url());
  expect(url.searchParams.get("seed")).toBeNull();                              // like Play again: a new world next time
  expect(url.searchParams.get("cfg")).toBe(link.searchParams.get("cfg"));       // the edited assumptions stay
});

test("on a small phone, Stop here brings its panel into view", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await startGame(page, "PAUSE-REVEAL");
  await playTurn(page, { stopAtPause: true });
  await page.getByRole("button", { name: "Stop here" }).click();
  await expect(page.getByRole("button", { name: "Copy link to this world" })).toBeInViewport();
  await expect(page.getByRole("button", { name: "Stop here" })).toBeFocused();   // opening the panel leaves focus on the toggle
  await expect(page.getByRole("button", { name: "Stop here" })).toBeInViewport();
});

test("at 400% zoom, opening Stop here keeps the focused toggle on screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 });                       // 1280×1024 at 400%: WCAG reflow
  await startGame(page, "PAUSE-ZOOM");
  await playTurn(page, { stopAtPause: true });
  const stop = page.getByRole("button", { name: "Stop here" });
  await stop.focus();
  await page.keyboard.press("Enter");
  await expect(stop).toHaveAttribute("aria-expanded", "true");
  await expect(stop).toBeFocused();
  await expect(stop).toBeInViewport();
});

test("Keep going still works after opening Stop here", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await startGame(page, "PAUSE-CHANGE-MIND");
  await playTurn(page, { stopAtPause: true });
  const stop = page.getByRole("button", { name: "Stop here" });
  await stop.click();
  await expect(page.getByTestId("world-link")).toContainText("seed=PAUSE-CHANGE-MIND");
  await page.getByRole("button", { name: "Copy link to this world" }).click();
  await expect(page.getByText("Link copied.")).toBeVisible();
  await stop.click();                                                            // close the panel, then open it again
  await stop.click();
  await expect(page.getByTestId("world-link")).toBeVisible();
  await expect(page.getByText("Link copied.")).toHaveCount(0);                   // nothing copied since it reopened
  await page.getByRole("button", { name: LABEL.keepGoing }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Open-Weight Release");
});

test("a run that pauses, opens Stop here and keeps going matches a replay from the world link", async ({ browser }) => {
  test.slow();                                                                   // two whole games
  const plan = { prefer: "B", track: "Diplomacy" as const, forecast: 35 };
  const runs: string[] = [];

  const kept = await (await browser.newContext()).newPage();
  await startGame(kept, "TASTER-SAME");
  await playTurn(kept, { ...plan, stopAtPause: true });
  await kept.getByRole("button", { name: "Stop here" }).click();
  const link = await kept.getByTestId("world-link").innerText();
  await kept.getByRole("button", { name: LABEL.keepGoing }).click();             // the player looked at Stop here, then went on
  await playToDebrief(kept, plan);
  runs.push(await runSummaryJson(kept));
  await kept.context().close();

  const replay = await (await browser.newContext()).newPage();
  await replay.goto(link);                                                       // what a friend, or the player later, opens
  await replay.getByRole("button", { name: LABEL.start }).click();
  await playToDebrief(replay, plan);
  runs.push(await runSummaryJson(replay));
  await replay.context().close();

  expect(runs[1]).toBe(runs[0]);
  expect(runs[0]).toContain("TASTER-SAME");
});

// ---------------------------------------------------------------- Phase 13: a debrief for everyone

test("the debrief's reference panels start closed with a teaser, and open from their heading", async ({ page }) => {
  await startGame(page, "PANELS-1");
  await playToDebrief(page);
  for (const name of [/The world you were in/, /Calibration/, /Governance record/, /What you never saw/]) {
    const heading = page.getByRole("heading", { level: 2, name });
    await expect(heading).toBeVisible();
    await expect(heading.getByRole("button")).toHaveAttribute("aria-expanded", "false");
  }
  for (const name of [/What if/, /Decision quality versus luck/]) {
    await expect(page.getByRole("heading", { level: 2, name }).getByRole("button")).toHaveCount(0);    // always open: not toggles
  }

  const chart = page.getByRole("img", { name: /^Calibration chart/ });
  const teaser = page.getByText("How close your forecasts came to what happened");
  await expect(chart).toHaveCount(0);                                        // a closed panel renders nothing
  await expect(teaser).toBeVisible();
  await openPanel(page, /Calibration/);
  await expect(teaser).toHaveCount(0);
  await expect(chart).toBeVisible();
  expect((await chart.locator("svg").first().boundingBox())?.width).toBeGreaterThan(100);   // the chart measured a real box
});

test("each reviewed decision leads with what was chosen, keeps its tag in view and tucks the reasons behind a disclosure", async ({ page }) => {
  await startGame(page, "QUALITY-1");
  await playToDebrief(page);
  await expect(page.getByText("Weighing the options you had")).toHaveCount(0, { timeout: 10_000 });
  await expect(page.getByText(/^Under this game's assumptions, of your 8 decisions, /)).toBeVisible();   // the tally, once the rankings are in

  const reviews = page.getByTestId("decision-review");
  await expect(reviews).toHaveCount(8);
  const first = reviews.first();
  await expect(first.getByRole("heading", { level: 3 })).not.toHaveText(/^Turn \d/);                 // the option's own words, not "Turn 1, …: option A"
  await expect(first.getByText(/^Turn 1, .+: option [A-Z]$/)).toBeVisible();
  await expect(first.getByTestId("luck-tag")).toBeVisible();
  const why = first.locator("details");
  await expect(why).toHaveCount(1);
  await expect(why).not.toHaveAttribute("open");
  await why.locator("summary").click();
  await expect(why.locator("li").first()).toHaveText(/^(Under this game's assumptions|No chance event)/);

  await openAllPanels(page);                                                  // every "Why this tag" open
  const everything = (await reviews.allInnerTexts()).join(" ");
  expect(everything).toContain("Under this game's assumptions, the chance of");
  // Quoted labels name events and states of the world, such as “the authentication result matched”, never the decision,
  // so they are set aside; every word the sentences add around them is checked.
  expect(everything.replace(/“[^”]*”/g, "“…”")).not.toMatch(/\b(right|wrong|correct|incorrect|mistake|should have)\b/i);
});

test("the world panel reads the draw odds from the weights in force, and the Brier score is explained in plain words", async ({ page }) => {
  await page.goto("/?facilitator=1&seed=WEIGHTS");
  await page.locator("#weight-benign").fill("50");                           // 50 / 40 / 30: shares of 42%, 33% and 25%
  await page.goto(await page.getByTestId("participant-link").innerText());
  await page.getByRole("button", { name: LABEL.start }).click();
  await playToDebrief(page);

  await openPanel(page, /The world you were in/);
  await expect(page.getByText(/a benign world 42% of the time, a contested one 33% and a hard one 25%/)).toBeVisible();
  await page.getByText("View assumptions").click();                            // the assumptions table shows the same shares
  await expect(page.getByRole("columnheader", { name: "Benign world (42%)" })).toBeVisible();
  await openPanel(page, /Calibration/);
  await expect(page.getByText(/Lower means closer\./)).toBeVisible();
  const scores = page.getByRole("table", { name: /^Forecast scores on the same questions/ });   // a comparison, not a ranking
  await expect(scores.getByRole("rowheader").first()).toHaveText("You");
  await expect(page.getByText("Brier scores, best first")).toHaveCount(0);
  await expect(page.getByText(/^Anyone who opens this link plays the same world/)).toBeVisible();   // edited odds travel only in the link
});

test("a what-if shows how the 1,000 replays ended, in a table captioned as the model's output", async ({ page }) => {
  await startGame(page, "WHATIF-1");
  await playToDebrief(page);
  await expect(page.getByText("Weighing the options you had")).toHaveCount(0, { timeout: 10_000 });
  await page.getByLabel("The decision to change").selectOption({ index: 2 });
  await page.getByRole("button", { name: "Rerun 1,000 games" }).click();

  const result = page.getByTestId("what-if-result");
  await expect(result).toBeVisible();
  const table = result.getByRole("table");
  await expect(table.locator("caption")).toHaveText(/^Under this game's assumptions, how the 1,000 replays ended/);
  await expect(table.getByRole("columnheader")).toHaveText(["Ending", "Your choices, replayed", "With the change"]);
  const rows = await table.locator("tbody tr").evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll("td")].map((td) => td.textContent ?? "")));
  expect(rows.length).toBeGreaterThan(0);
  for (const column of [0, 1]) {
    const shares = rows.map((cells) => cells[column]!);
    for (const share of shares) expect(share).toMatch(/^\d{1,3}%$/);
    const total = shares.reduce((sum, share) => sum + Number.parseInt(share, 10), 0);
    expect(Math.abs(total - 100)).toBeLessThanOrEqual(rows.length);        // shares of the runs, give or take rounding
  }

  expect(await result.evaluate((el) => el.closest("[aria-live]") === null)).toBe(true);   // the table is not read out
  await expect(page.getByRole("status").filter({ hasText: /^Under this game's assumptions, choosing / })).toHaveCount(1);   // the headline is
  const sentences = await result.locator("p").allInnerTexts();                 // the table adds no paragraph
  for (const sentence of sentences.slice(0, -1)) expect(sentence.startsWith("Under this game's assumptions")).toBe(true);
  expect(sentences.at(-1)).toContain("This is the model's output, not a finding.");
  await expect(page.getByLabel("The decision to change")).toHaveValue("2");
});

test("the debrief reads in the agreed order, each section numbered as the rail numbers it", async ({ page }) => {
  await startGame(page, "ORDER-1");
  await playToDebrief(page);
  const order = [/At a glance/, /What if/, /Decision quality versus luck/, /The world you were in/, /Calibration/, /Governance record/, /What you never saw/, /Talk it over/, /Share your run/];
  const titles = await page.getByTestId("debrief").locator("h2").allInnerTexts();
  expect(titles).toHaveLength(order.length);
  order.forEach((pattern, index) => {
    expect(titles[index]).toMatch(pattern);
    expect(titles[index]).toMatch(new RegExp(`^${index + 1}\\.`));
  });
  const prompts = await page.getByRole("region", { name: /Talk it over/ }).getByRole("listitem").allInnerTexts();
  expect(prompts.length).toBeGreaterThanOrEqual(4);
  for (const prompt of prompts) expect(prompt.trim().endsWith("?")).toBe(true);
});

test("At a glance picks a decision to argue about, and trying a different choice opens the what-if on it", async ({ page }) => {
  await startGame(page, "GLANCE-1");
  await playToDebrief(page);
  const glance = page.getByRole("region", { name: /At a glance/ });
  await expect(glance.getByRole("heading", { level: 3, name: "Your world" })).toBeVisible();
  await expect(glance.getByText(/^You were governing a (benign|contested|hard) world\.$/)).toBeVisible();
  await expect(glance.getByRole("heading", { level: 3, name: /^The (least likely thing that happened|likeliest thing that did not happen)$/ })).toBeVisible();
  await expect(glance.getByText("Would you defend this choice, knowing how it turned out?")).toBeVisible();
  await expect(glance.getByText(/^Under this game's assumptions, your decision in turn \d, .+, (raised|lowered|left) its odds/)).toBeVisible();
  expect(await glance.innerText()).not.toMatch(/your record/i);

  const pivotal = (await page.getByTestId("pivotal-decision").getAttribute("data-index"))!;
  const decision = page.getByLabel("The decision to change");
  await expect(decision).toHaveValue(pivotal);                               // the what-if opens on the same decision
  await decision.selectOption(pivotal === "0" ? "1" : "0");
  await glance.getByRole("button", { name: "Try a different choice here" }).click();
  await expect(decision).toHaveValue(pivotal);
  await expect(page.getByLabel("What you might have done instead")).toBeFocused();

  await expect(page.getByText("Weighing the options you had")).toHaveCount(0, { timeout: 10_000 });
  await expect(page.getByTestId("pivotal-decision").getByText(/^(Sound|Risky) and (fortunate|unlucky)$/)).toBeVisible();
  await expect(page.getByTestId("luck-tag")).toHaveCount(8);                // the glance adds no ninth tag
});

test("the link to this world opens the same world, gives nothing away and is sent nowhere", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await startGame(page, "SHARE-1");
  await playToDebrief(page);
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));

  await expect(page.getByRole("heading", { level: 2, name: /Share your run/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Play a new world" })).toBeVisible();
  await expect(page.getByText(/^Anyone who opens this link, or enters seed code SHARE-1, plays the same world/)).toBeVisible();
  await page.getByRole("button", { name: "Copy link to this world" }).click();
  await expect(page.getByText("Link to this world copied.")).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  await expect(page.getByTestId("world-link")).toHaveText(link);              // shown as well as copied, for a blocked clipboard
  expect(new URL(link).searchParams.get("seed")).toBe("SHARE-1");
  expect(link).not.toContain("facilitator");
  expect(requests.filter((url) => !url.startsWith("http://localhost"))).toEqual([]);

  await page.goto(link);                                                     // what the friend opens: a fresh start in the same world
  await expect(page.getByLabel(/^Seed code/)).toHaveValue("SHARE-1");
  await expect(page.getByTestId("debrief")).toHaveCount(0);
});

test("with reduced motion, trying a different choice jumps to the what-if at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 740 });
  await startGame(page, "GLANCE-2");
  await playToDebrief(page);
  await page.getByRole("button", { name: "Try a different choice here" }).click();
  const inView = await page.evaluate(() => {                                 // read once, no waiting: a smooth scroll would still be under way
    const box = document.getElementById("what-if-option")!.getBoundingClientRect();
    return box.top >= 0 && box.bottom <= window.innerHeight;
  });
  expect(inView).toBe(true);
  await expect(page.getByLabel("What you might have done instead")).toBeFocused();

  await expect(page.getByText("Weighing the options you had")).toHaveCount(0, { timeout: 10_000 });
  await page.getByRole("button", { name: "Rerun 1,000 games" }).click();
  await expect(page.getByTestId("what-if-result").getByRole("table")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);   // the endings table fits a phone
});

test("the debrief rail links to every section, marks none as current, and opens a closed panel it points to", async ({ page }) => {
  await startGame(page, "RAIL-1");
  await playToDebrief(page);
  const rail = page.getByRole("navigation", { name: "In this debrief" });
  const links = rail.getByRole("link");
  await expect(links).toHaveCount(9);
  await expect(rail.locator("[aria-current]")).toHaveCount(0);               // a table of contents: no section is "current"
  await expect(page.getByRole("complementary", { name: "State of the nation" })).toHaveCount(0);   // the in-play estimates stay off the debrief
  for (let index = 0; index < 9; index++) {
    const link = links.nth(index);
    const number = String(index + 1);
    expect(await link.innerText()).toMatch(new RegExp(`^0?${number}`));
    const target = page.locator(`${await link.getAttribute("href")} > h2`);
    expect(await target.innerText()).toMatch(new RegExp(`^${number}\\.`));  // the rail and the heading agree
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(24);   // WCAG 2.2 target size
  }

  await rail.getByRole("link", { name: /Calibration/ }).click();
  await expect(page).toHaveURL(/#panel-calibration$/);
  const toggle = page.getByRole("heading", { level: 2, name: /Calibration/ }).getByRole("button");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("img", { name: /^Calibration chart/ })).toBeVisible();

  await toggle.click();                                                       // closed again from its heading
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await rail.getByRole("link", { name: /Calibration/ }).click();              // same hash: no hashchange event fires
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
});
