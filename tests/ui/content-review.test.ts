import { expect, test } from "vitest";
import { loadContent, publicContent } from "../../src/content";
import type { Track } from "../../src/engine";
import { runSummary, runSummaryText } from "../../src/ui/debrief/copy";
import { createSession } from "../../src/ui/session";
import { storyRecord } from "../../src/ui/story";

const rules = loadContent();
const pub = publicContent(rules);
const api = createSession(rules);
const investments: Record<string, Track> = { d: "diplomacy", e: "evaluation", p: "provenance", c: "defensiveCyber" };

// Use only legal UI actions, including the interruption, with no forced facts or metrics.
function play(seed: string, choices: string, tracks: string) {
  let session = api.start("READ-" + seed);
  const reports = new Map<string, string[]>();
  for (const [i, choice] of Array.from(choices).entries()) {
    const forecast = api.forecast(session, 0.5);
    session = i === choices.length - 1
      ? api.completeFinal(forecast, choice)
      : api.completeNonFinal(api.decide(forecast, choice), investments[tracks[i]!]!);
    const turn = session.completed!;
    reports.set(turn.scenarioId, turn.after.headlines);
  }
  const view = session.completed!.after;
  expect(view.phase).toBe("debrief");
  const summary = runSummary(view, id => pub.scenarios[id]!.title, pub.endings[view.debrief!.endingId]!.title);
  const prompt = storyRecord(pub, session.signed, [], view.history).at(-1)!.prompt;
  expect(runSummaryText(summary)).toContain(view.headlines[0]);
  return { view, prompt, reports, summary };
}

test.each([
  ["0002", "CBAADADB", "deeeppp", "unknown-frontier"],
  ["0001", "CCBACACC", "pedddec", "fortress"],
  ["0003", "DCDDBDDB", "dceecep", "dependent-state"],
  ["0024", "BABDEACA", "cppepdd", "deregulated-frontier"],
  ["0033", "CACCDBDB", "ccceeep", "responsible-ai-power"],
])("READ-%s with %s and %s reaches %s", (seed, choices, tracks, ending) => {
  const { view } = play(seed, choices, tracks);
  expect(view.debrief!.endingId).toBe(ending);
  if (ending === "unknown-frontier") {
    expect(view.stateCapacity).toBe("Strong");
    expect(view.truth!.metrics.stateCapacity).toBe(58);
    expect(play(seed, choices, "deepcpp").view.debrief!.endingId).not.toBe(ending);
  }
});

test.each([
  ["0005", "CDAAABCD", "dddeeep", true, /allies agreed/, true],
  ["0005", "CDAAABCD", "ddpeeep", false, /allies declined/, true],
  ["0001", "CCBACACC", "pedddec", true, /held off/, true],
  ["0006", "DBCCABAC", "pdcpeed", false, /then approved/, false],
] as const)("the handover and deployment forecast match READ-%s %s %s", (seed, choices, tracks, success, wording, hypothetical) => {
  const { view, prompt, summary } = play(seed, choices, tracks);
  expect(view.history!.at(-1)!.succeeded).toBe(success);
  expect(prompt).toMatch(wording);
  expect(Boolean(summary.decisions.at(-1)!.hypothetical)).toBe(hypothetical);
});

test.each([
  ["0021", "CCCCEAAE", "dpcpdep", 0, "fabricated"],
  ["0045", "DBBDECBD", "pccpdee", 1, "fabricated"],
  ["0069", "ABABEABD", "ppddede", 1, "genuine"],
  ["0390", "BCCAEBCB", "pppecdd", 0, "genuine"],
] as const)("the provisional election verdict and the eventual truth are distinct on READ-%s", (seed, choices, tracks, truth, verdict) => {
  const { reports, view } = play(seed, choices, tracks);
  const report = reports.get("deepfake-election")![0]!;
  expect(report).toContain("appears " + verdict);
  expect(report).toContain("provisional");
  expect(view.debrief!.forecasts.find(f => f.scenarioId === "deepfake-election")!.outcome).toBe(truth);
  expect(JSON.stringify(pub.scenarios["deepfake-election"])).not.toMatch(/authentication-correct|headlineVariants/);
});

test("the debrief shows the cooperation available when the lab considered early access", () => {
  for (const [tracks, value, met] of [["pdcpeed", 44, false], ["ddcpeep", 48, true]] as const) {
    const { view } = play("0006", "DBCCABAC", tracks);
    const request = view.history![1]!;
    expect(request.succeeded).toBe(met);
    expect(request.requirements).toMatchObject([{ value, met }]);
  }
});

test("the incident recognises existing rules, and the first quarterly report arrives at the election", () => {
  const previous = play("0030", "CDCACDBB", "ccdcdpe");
  expect(previous.reports.get("incident-bio")![0]).toContain("already mandatory");
  const quarterly = play("0001", "CCBACACC", "pedddec");
  expect(quarterly.reports.get("deepfake-election")!.join(" ")).toContain("first quarterly figures");
});
