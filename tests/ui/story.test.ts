import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { challengeFor, loadContent, meetingFor, publicContent, storyFor } from "../../src/content";
import { Handover, LookingBack } from "../../src/ui/components/Story";
import { exampleActions, exampleSeed } from "../../src/ui/crisisPreview";
import { runSummary, runSummaryText } from "../../src/ui/debrief/copy";
import { createSession } from "../../src/ui/session";
import { storyRecord } from "../../src/ui/story";

const content = loadContent();
const pub = publicContent(content);
const api = createSession(content);
const election = api.apply(api.start(exampleSeed), exampleActions("ready"));
const review = api.completeNonFinal(api.decide(api.forecast(election, 0.35), "A"), "diplomacy");
const final = api.completeNonFinal(api.decide(api.forecast(review, 0.35), "A"), "diplomacy");

test.each(["attribution-gap", "open-weight-release"])("%s has a different response to every confirmed decision", scenarioId => {
  const choices = pub.scenarios[scenarioId]!.choices;
  const prompts = new Set<string>();
  for (const { id, text } of choices) {
    const signed = [{ scenarioId, choiceId: id, turn: 1 }];
    const [entry] = storyRecord(pub, signed, [1]);
    prompts.add(entry!.prompt);
    expect(entry!.choice).toBe(text);
    expect(entry!.question).toBe(challengeFor(meetingFor(scenarioId)!, id));
    expect(storyRecord(pub, signed, [2])[0]!.question).toBeUndefined();
  }
  expect(prompts.size).toBe(choices.length);
  expect(storyFor(scenarioId, "X")).toBeUndefined();
});

test("the 2030 challenge uses September's actual decision, keeping saved questions private", () => {
  const record = storyRecord(pub, review.signed, [1, 2]);
  const markup = renderToStaticMarkup(createElement(LookingBack, {
    content: pub, view: review.completed!.after, record, final: false,
  }));
  expect(markup).toContain(record[1]!.prompt);
  expect(markup).toContain(record[1]!.speaker);
  expect(markup).toContain("September 2027");
  expect(markup).not.toContain(record[0]!.prompt);
  expect(markup).not.toContain(record[1]!.question);
});

test("the last meeting reveals only memories present in the displayed state and questions the player kept", () => {
  const view = final.completed!.after;
  const record = storyRecord(pub, final.signed, [1, 2]);
  const markup = renderToStaticMarkup(createElement(LookingBack, { content: pub, view, record, final: true }));
  expect(markup).toContain(record[0]!.prompt);
  for (const item of record) expect(markup).toContain(item.question);
  expect(markup).toContain(view.current!.adviserMemory.shah);
  const resolved = { ...view, current: { ...view.current!, adviserMemory: { shah: null, chen: null, okafor: null, harcourt: null } } };
  const quiet = renderToStaticMarkup(createElement(LookingBack, {
    content: pub, view: resolved, record: storyRecord(pub, final.signed, []), final: true,
  }));
  expect(quiet).not.toMatch(/on the 2030 tests|private notes/);
  expect(storyRecord(pub, api.start("NEW").signed, [1, 2])).toEqual([]);
});

test.each(["A", "B", "C", "D", "E"])("the handover for %s preserves history, scoring and shared output", id => {
  const played = api.completeFinal(api.forecast(final, 0.35), id);
  const view = played.completed!.after;
  const before = JSON.stringify(view);
  const record = storyRecord(pub, played.signed, [2], view.history);
  const markup = renderToStaticMarkup(createElement(Handover, { record, onCompare: () => {} }));
  const summary = runSummary(view, key => pub.scenarios[key]!.title, view.debrief!.endingId);
  expect(record.at(-1)!.choiceId).toBe(id);
  if (id === "E" || id === "D") {
    expect(summary.decisions.at(-1)?.hypothetical).toBe(true);
    expect(runSummaryText(summary)).toContain("hypothetical deployment");
  }
  if (id === "A" || id === "B") {
    expect(summary.decisions.at(-1)?.hypothetical).toBeUndefined();
    expect(runSummaryText(summary)).not.toContain("hypothetical deployment");
  }
  expect(markup).toContain(storyFor("threshold-2032", id, view.history!.at(-1)!.succeeded)!.prompt);
  expect(markup).toContain(record[1]!.question);
  expect(markup).toContain("Reconsider your September 2027 decision");
  for (const item of record) expect(view.history![item.turn - 1]!.choiceId).toBe(item.choiceId);
  expect(JSON.stringify(summary) + runSummaryText(summary)).not.toContain(record[1]!.question);
  expect(JSON.stringify(view)).toBe(before);
});
