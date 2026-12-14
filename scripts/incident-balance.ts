// Matched comparison of the three base options. The fourth choice requires
// preparation, so compare it with B only on the subset where both were available.
// Run with node --import tsx scripts/incident-balance.ts.
import { loadContent } from "../src/content/load";
import { hashString } from "../src/engine/rng";
import { endingScore } from "../src/engine/scoring";
import { playSeed, PROFILES } from "../src/engine/simulate";

const content = loadContent();
const incidents = ["incident-cyber", "incident-bio", "false-alarm"];
const mean = (values: number[]) => values.length
  ? (values.reduce((sum, n) => sum + n, 0) / values.length).toFixed(3)
  : "n/a";

for (const profile of PROFILES) {
  const rows = new Map(incidents.map(id => [id, {
    reached: 0, a: [] as number[], b: [] as number[], c: [] as number[],
    wins: 0, ties: 0, dMinusB: [] as number[],
  }]));
  for (let i = 0; i < 4000; i++) {
    const seed = hashString(`value:${profile}:${i}`);
    const baseline = playSeed(seed, content, "neutral", profile);
    const incident = baseline.history.find(row => rows.has(row.scenarioId));
    if (!incident) continue;
    const id = incident.scenarioId;
    const row = rows.get(id)!;
    row.reached++;
    const score = (option: string) => {
      const result = playSeed(seed, content, "neutral", profile, { [id]: option });
      if (result.history.find(r => r.scenarioId === id)?.choiceId === option) return endingScore(result.metrics);
    };
    const a = score("A"), b = score("B"), c = score("C"), d = score("D");
    if (b !== undefined && d !== undefined) row.dMinusB.push(d - b);
    if (a === undefined || b === undefined || c === undefined) continue;
    row.a.push(a);
    row.b.push(b);
    row.c.push(c);
    const margin = b - Math.max(a, c);
    if (margin > 1e-8) row.wins++;
    else if (Math.abs(margin) <= 1e-8) row.ties++;
  }
  for (const [id, r] of rows) {
    console.log(profile, id, "reached", r.reached, "matched ABC", r.b.length,
      "means", mean(r.a), mean(r.b), mean(r.c), "B outright wins", r.wins,
      "B ties for best", r.ties, "matched BD", r.dMinusB.length, "mean D minus B", mean(r.dMinusB));
  }
}
