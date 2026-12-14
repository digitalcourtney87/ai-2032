import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { loadContent, publicContent } from "../../src/content";
import type { Action } from "../../src/engine";
import { CrisisBriefing } from "../../src/ui/components/CrisisBriefing";
import { CrisisClock } from "../../src/ui/components/CrisisClock";
import { exampleActions, exampleSeed, type Example } from "../../src/ui/crisisPreview";
import { createSession } from "../../src/ui/session";

const content = loadContent();
const pub = publicContent(content);
const api = createSession(content);

function preview(example: Example, actions: Action[] = exampleActions(example), seed = exampleSeed) {
  const session = api.apply(api.start(seed), actions);
  const view = session.completed!.after;
  const scenario = pub.scenarios[view.current!.scenarioId]!;
  const markup = renderToStaticMarkup(createElement(CrisisBriefing, {
    content: pub, signed: session.signed, view, scenario, onContinue: () => {},
  }));
  return { markup, session, view, scenario };
}

test("the incident recalls the actual pact and no subsequent choices", () => {
  const { markup, session, scenario } = preview("incident");
  expect(scenario.id).toBe("incident-cyber");
  expect(markup).toContain("We chose a reporting pact");
  expect(markup).toContain("From one incident");
  expect(session.signed).toHaveLength(3);
  for (const decision of session.signed) {
    expect(Object.keys(decision).sort()).toEqual(["choiceId", "scenarioId", "turn"]);
  }
  expect(markup).toContain("January 2027");
  expect(markup).not.toContain("The Election Recording");
  expect(api.empty().signed).toEqual([]);
  expect(api.start("NEW").signed).toEqual([]);
});

test("three C decisions never invent a pact or an adviser memory", () => {
  const actions = exampleActions("incident").map((a) => a.type === "DECIDE" ? { ...a, choiceId: "C" } : a);
  const { markup, scenario } = preview("incident", actions);
  expect(scenario.id).toBe("incident-cyber");
  expect(markup).not.toMatch(/What we decided then|reporting pact/);
  expect(markup).toContain("What do we do now?");
});

test.each(["ready", "locked"] as const)("election %s preserves its real option status", (id) => {
  const { markup, view, scenario, session } = preview(id);
  expect(scenario.id).toBe("deepfake-election");
  expect(view.current!.choices.find((c) => c.id === "E")!.status).toBe(id === "ready" ? "available" : "locked");
  expect(markup).toContain(id === "ready" ? "A fast result could still be mistaken" : "Unavailable. This needs Provenance infrastructure at level 2");
  expect(markup).not.toContain("recording-authentic");
  expect(markup).not.toContain("authentication-correct");
  expect(markup).not.toContain("What we decided then");
  expect(session.signed).toHaveLength(5);
  const played = api.completeNonFinal(api.decide(api.forecast(session, 0.41), id === "ready" ? "E" : "A"), "diplomacy");
  expect(played.signed.at(-1)?.choiceId).toBe(id === "ready" ? "E" : "A");
});

test("the warning stays unconfirmed and the record never dates an unscheduled crisis", () => {
  const prefix = exampleActions("ready");
  const more: Action[] = [{ type: "FORECAST", value: 0.35 }, { type: "DECIDE", choiceId: "A" },
    { type: "INVEST", track: "defensiveCyber" }, { type: "ADVANCE" }];
  const { scenario, markup } = preview("ready", [...prefix, ...more], "DESK-0");
  expect(scenario.id).toBe("false-alarm");
  expect(markup).toContain("Unconfirmed report");
  expect(markup).not.toMatch(/false-alarm|alarm-real|Commission analysis/);
  expect(preview("ready").markup).toContain("Unscheduled");
});

test("the crisis clock is fixed by the visible step", () => {
  for (const [step, time] of ["6:00", "4:30", "3:00", "1:00", "0:00"].entries()) {
    const markup = renderToStaticMarkup(createElement(CrisisClock, { step, inverted: true }));
    expect(markup).toContain(time + " remaining");
  }
});

test("the election stays an open question until the recording is assessed", () => {
  const { scenario, markup } = preview("ready");
  expect(scenario.title).toBe("The Election Recording");
  expect(scenario.forecastQuestion).toContain("authentic");
  expect(markup).not.toContain("The Deepfake Election");
});

test("follow-on forecasts use the same deadline in the question and the resolution", () => {
  for (const id of ["incident-cyber", "incident-bio"]) {
    const scenario = pub.scenarios[id]!;
    expect(scenario.resolvesBy).toBe("2032-10");
    expect(scenario.forecastQuestion).toContain("October 2032");
  }
});
