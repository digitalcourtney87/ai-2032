// Run with node --import tsx scripts/content-review.ts. Editorial examples only.
// The neutral bot samples available choices. These are not player frequencies.
import { loadContent } from "../src/content/load";
import { createGame, reduce } from "../src/engine/reduce";
import { playOut } from "../src/engine/simulate";

import type { Content, Effects, QueueSpec, Scenario, Track } from "../src/engine/types";

const content = loadContent();
// Optimistic ceilings under the default rules, independent of the sample.
// Credit every positive conditional effect, even if the conditions conflict,
// and every queued benefit immediately. One choice per scene, one interruption.
// Both metrics stay above the clamp floor even after all their possible losses.
function ceiling(key: "cooperation" | "stateCapacity", includeFinal: boolean) {
  const { config, events, scenarios, sequence } = content;
  const gain = (effects: Effects) => Math.max(0, effects[key] ?? 0);
  const bonus = (conditions: { effects: Effects }[]) =>
    conditions.reduce((sum, c) => sum + gain(c.effects), 0);
  const rewards = new Map(events.map(e => {
    if (e.mitigations.some(m => m.factor < 0 || m.factor > 1)) throw Error("Review event multipliers");
    return [e.id, gain(e.effects) + bonus(e.conditionalEffects)];
  }));
  const queued = (queue: QueueSpec[]) => queue.reduce((sum, q) => sum + rewards.get(q.eventId)!, 0);
  const best = (s: Scenario) => Math.max(...s.choices.map(c => Math.max(
    gain(c.visibleEffects) + gain(c.hiddenEffects) + bonus(c.conditionalEffects) + queued(c.queues),
    c.onFailure ? gain(c.onFailure.effects) + queued(c.onFailure.queues) : 0
  )));
  const ids = includeFinal ? sequence : sequence.slice(0, -1);
  const scheduled = scenarios.filter(s => ids.includes(s.id)).map(best);
  const interrupt = Math.max(...scenarios.filter(s => !sequence.includes(s.id)).map(best));
  const initial = events.filter(e => e.initial).reduce((sum, e) => sum + rewards.get(e.id)!, 0);
  const tracks = Object.values(config.trackBonuses).reduce((sum, effect) => sum + 3 * gain(effect), 0);
  const drift = (ids.length + 1) * config.drift[key];
  const upper = config.startingMetrics[key] + drift + tracks + initial + interrupt + scheduled.reduce((a, b) => a + b, 0);
  console.log(key, includeFinal ? "at ending" : "before final decision", { scheduled, interrupt, initial, tracks, drift, upper });
}
ceiling("cooperation", false);
ceiling("stateCapacity", true);

const totals = new Map<string, { count: number; first: string }>(
  content.endings.map(e => [e.id, { count: 0, first: "" }])
);
const games = 5000;

for (let i = 1; i <= games; i++) {
  const code = "READ-" + String(i).padStart(4, "0");
  const game = playOut(createGame(code, content), content, "neutral");
  const { history, metrics, outcomes } = game;
  const ending = game.debrief!.endingId;
  const last = history.at(-1)!;
  const chose = (id: string, choice: string) =>
    history.some(h => h.scenarioId === id && h.choiceId === choice);
  const firedAt = (id: string, scenario: string) =>
    outcomes.some(o => o.eventId === id && o.fired && history.some(h => h.turn === o.turn && h.scenarioId === scenario));
  function count(label: string, matches = true) {
    if (!matches) return;
    const entry = totals.get(label);
    if (entry?.count) entry.count++;
    else totals.set(label, {
      count: 1, first: [code, history.map(h => h.choiceId).join(""), history.find(h => !content.sequence.includes(h.scenarioId))!.scenarioId,
        "capacity", metrics.stateCapacity, "economy", metrics.economy, "trust", metrics.publicTrust].join(" ")
    });
  }
  count(ending);
  count("Dependent with capacity above start", ending === "dependent-state" && metrics.stateCapacity > content.config.startingMetrics.stateCapacity);
  count("Fortress with economy above start", ending === "fortress" && metrics.economy > content.config.startingMetrics.economy);
  count("Deregulated with prohibition", ending === "deregulated-frontier" && last.choiceId === "E");
  count("Responsible with trust below 40", ending === "responsible-ai-power" && metrics.publicTrust < 40);
  count("Graduate A", chose("graduate-collapse", "A"));
  count("Labour report at election", firedAt("labour-data-signal", "deepfake-election"));
  count("Unannounced checks B", chose("sandbagging-finding", "B"));
  count("Checks reported on final turn", firedAt("sandbagging-finding", "threshold-2032"));
  count("Emergency oversight after earlier screening", chose("biology-result", "C") && chose("incident-bio", "B"));
  count("Election D", chose("deepfake-election", "D"));
  count("Election E", chose("deepfake-election", "E"));
  count("Early access requested", chose("open-weight-release", "B"));
  count("Early access refused", history.some(h => h.scenarioId === "open-weight-release" && h.choiceId === "B" && !h.succeeded));
  count("Final " + last.choiceId);
  count("Reversed delay", last.choiceId === "C" && !last.succeeded);
  count("Allies declined pause", last.choiceId === "D" && !last.succeeded);
  count("Deployment incident in final report", firedAt("post-deployment-incident", "threshold-2032"));
}
console.log(games, "neutral runs. First example shows seed, choices in play order, interrupt and final values.");
for (const [label, { count, first }] of [...totals].sort()) console.log(label, count, first);

// Keep the plan fixed by scheduled scenario, including when the interruption
// moves. Take A at any interruption. Invest by turn, forecast 50%, buy no info.
// Count an unaffordable plan separately instead of silently changing the policy.
function replay(rules: Content, code: string, plan: string, investments: Track[]) {
  let game = createGame(code, rules);
  while (game.phase !== "debrief") {
    switch (game.phase) {
      case "forecast":
        game = reduce(game, { type: "FORECAST", value: 0.5 }, rules);
        break;
      case "decide": {
        const ctx = game.current!;
        const choiceId = plan[rules.sequence.indexOf(ctx.scenarioId)] ?? "A";
        if (!ctx.choices.some(c => c.id === choiceId && c.status === "available")) return;
        game = reduce(game, { type: "DECIDE", choiceId }, rules);
        break;
      }
      case "invest":
        game = reduce(game, { type: "INVEST", track: investments[game.turn - 1]! }, rules);
        break;
      default:
        game = reduce(game, { type: "ADVANCE" }, rules);
    }
  }
  return game;
}

const original = structuredClone(content);
const proposal = original.scenarios.find(s => s.id === "threshold-2032")!.choices.find(c => c.id === "D")!;
proposal.succeedsWhen!.find(c => c.metric?.key === "cooperation")!.metric!.value = 65;
const ending = original.endings.find(e => e.id === "unknown-frontier")!;
ending.when.find(c => c.metric?.key === "stateCapacity")!.metric!.value = 70;
original.config.capacityLabels.strongFrom = 65;

function compare(code: string, plan: string, investments: Track[]) {
  for (const rules of [original, content]) {
    const example = replay(rules, code, plan, investments);
    if (!example) throw Error("Review route unavailable for " + code);
    const last = example.history.at(-1)!;
    console.log(code, rules === original ? "original" : "current", example.history.map(h => h.choiceId).join(""),
      "final choice succeeded", last.succeeded, "ending", example.debrief!.endingId,
      "capacity", example.metrics.stateCapacity, "risk", example.metrics.systemicRisk);
  }
  let completed = 0;
  let reached = 0;
  for (let i = 1; i <= games; i++) {
    const game = replay(content, "READ-" + String(i).padStart(4, "0"), plan, investments);
    if (!game) continue;
    completed++;
    if (plan.endsWith("D") ? game.history.at(-1)!.succeeded : game.debrief!.endingId === "unknown-frontier") reached++;
  }
  console.log(plan, { attempted: games, completed, reached });
}
compare("READ-0005", "CDAABCD", ["diplomacy", "diplomacy", "diplomacy", "evaluation", "evaluation", "evaluation", "provenance"]);
compare("READ-0002", "CBAADDB", ["diplomacy", "evaluation", "evaluation", "evaluation", "provenance", "provenance", "provenance"]);
