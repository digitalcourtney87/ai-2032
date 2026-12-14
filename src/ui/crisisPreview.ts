import type { Action, Track } from "../engine";

export const examples = {
  incident: "The incident",
  release: "The incident after welcoming the release",
  bulletin: "Graduate jobs bulletin",
  ready: "Election with a verification service",
  locked: "Election without a verification service",
};
export type Example = keyof typeof examples;
export const exampleSeed = "DESK-1";

/** A short rehearsal uses real turns, never a fabricated state or a forced event. */
export function exampleActions(example: Example): Action[] {
  const early = example === "locked" ? "defensiveCyber" : "provenance";
  const tracks: Track[] = [early, early, "evaluation", "evaluation", "diplomacy"];
  return tracks.slice(0, example === "incident" || example === "release" ? 3 : example === "bulletin" ? 4 : 5).flatMap((track, i): Action[] => [
    { type: "FORECAST", value: 0.35 },
    { type: "DECIDE", choiceId: example === "release" && i === 0 ? "B" : "A" },
    { type: "INVEST", track },
    { type: "ADVANCE" },
  ]);
}

export interface SignedChoice {
  scenarioId: string;
  choiceId: string;
  turn: number;
}
