// The original five slots are fixed. Extras can complete the exposure sample
// but never replace a stop or a poor result in the first five.
export function blank() {
  return { consent: false, complete: false, laps: [], elapsed: 0 };
}

export function summary(rows) {
  const done = row => row.consent && row.complete;
  const first = rows.slice(0, 5).filter(done);
  const seen = row => row.exposure === "continued" || row.exposure === "invited";
  const originalSeen = first.filter(seen);
  const sample = [...originalSeen, ...rows.slice(5).filter(done).filter(seen)].slice(0, 5);
  const count = (group, key, value) => group.filter(row => row[key] === value).length;
  const times = first.filter(r => r.laps.length === 6).map(r => r.laps[5]).sort((a,b) => a-b);
  const middle = Math.floor(times.length / 2);
  const decide = (group, key) => {
    const yes = count(group, key, "yes");
    if (first.length < 5 || group.length < 5) return "Pending";
    if (yes >= 4) return "Met";
    return group.some(row => !["yes","no"].includes(row[key])) ? "Incomplete" : "Review";
  };
  return {
    completed: first.length, phones: count(first, "device", "phone"),
    keptPlaying: count(first, "decision", "go"), stopped: count(first, "decision", "stop"),
    leftEarly: count(first, "decision", "early"),
    tradeOff: count(first, "trade", "yes"), tradeResult: decide(first, "trade"),
    sawTurnTwo: originalSeen.length, noticed: count(originalSeen, "connection", "yes"),
    exposed: sample.length, unaided: count(sample, "connection", "yes"),
    linkResult: decide(sample, "connection"),
    timed: times.length, median: times.length ? (times[middle] + times[Math.floor((times.length-1)/2)]) / 2 : null,
    neutrality: Object.fromEntries(["dangerous", "safe", "both", "neither", "unclear"].map(key => [key, count(first,"neutral",key)])),
    policy: count(first,"policy","yes"),
  };
}

export function validate(row) {
  if (!row.consent) return "Confirm eligibility and permission before taking notes.";
  if (!row.device || !row.decision) return "Record the device and the first choice to continue or stop.";
  if (!row.exposure) return "Record whether the person saw the second briefing.";
  if (row.exposure === "continued" && row.decision !== "go") return "Keep the original stop. Use the separate invitation option.";
  if (row.exposure === "invited" && row.decision !== "stop") return "A separate invitation is for someone who chose Stop here.";
  if (row.decision !== "early" && !row.trade) return "Code the trade-off or mark it unassessed.";
  if (row.exposure !== "unseen" && !row.connection) return "Code the second briefing or mark it unassessed.";
  return "";
}

export function clock(ms) {
  const seconds = Math.floor(ms / 1000);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
