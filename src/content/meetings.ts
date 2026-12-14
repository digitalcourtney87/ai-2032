import { z } from "zod";
import raw from "./meetings.json";
import type { PublicScenario } from "./public";

// This experiment contains only public dialogue. It has no access to simulation conditions.
const text = z.string().trim().min(1);
const speaker = z.enum(["shah", "harcourt", "chen", "okafor"]);
const option = z.enum(["A", "B", "C", "D"]);
const scene = z.strictObject({
  situation: text,
  prompt: text,
  voices: z.record(speaker, z.strictObject({ position: text, ask: text, reply: text })),
  challenges: z.record(option, text),
});
export type Meeting = z.infer<typeof scene>;

const script = z.strictObject({
  "attribution-gap": scene,
  "open-weight-release": scene,
  januaryRecord: z.record(option, z.strictObject({ speaker, prompt: text })),
}).parse(raw);

export function meetingFor(id: string): Meeting | undefined {
  if (id === "attribution-gap" || id === "open-weight-release") return script[id];
}

export function challengeFor(meeting: Meeting, choice: string) {
  const id = option.safeParse(choice);
  return id.success ? meeting.challenges[id.data] : undefined;
}

export function recallFor(
  scenarioId: string,
  prior: PublicScenario | undefined,
  choice: string | undefined,
) {
  if (scenarioId !== "open-weight-release" || prior?.id !== "attribution-gap") return;
  const id = option.safeParse(choice);
  if (!id.success) return;
  const signed = prior.choices.find((c) => c.id === id.data);
  if (signed) return { ...script.januaryRecord[id.data], signed, date: prior.date };
}

export type Recall = NonNullable<ReturnType<typeof recallFor>>;
