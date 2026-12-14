import { z } from "zod";
import raw from "./story.json";

const line = z.string().trim().min(1);
const opening = z.enum(["A", "B", "C", "D"]);
const final = z.enum(["A", "B", "C", "D", "E"]);
const story = z.strictObject({
  appointment: line,
  septemberReview: z.record(opening, z.strictObject({
    speaker: z.enum(["shah", "harcourt", "chen", "okafor"]),
    prompt: line,
  })),
  finalMeeting: z.record(opening, line),
  handover: z.record(final, line),
  failedHandover: z.strictObject({ C: line, D: line }),
  reflection: line,
}).parse(raw);

export const { appointment, reflection } = story;

export function storyFor(scenarioId: string, choiceId: string, succeeded?: boolean) {
  if (scenarioId === "threshold-2032") {
    if (succeeded === false && (choiceId === "C" || choiceId === "D")) {
      return { prompt: story.failedHandover[choiceId] };
    }
    const choice = final.safeParse(choiceId);
    if (choice.success) return { prompt: story.handover[choice.data] };
  }
  const choice = opening.safeParse(choiceId);
  if (!choice.success) return;
  if (scenarioId === "attribution-gap") return { prompt: story.finalMeeting[choice.data] };
  if (scenarioId === "open-weight-release") return story.septemberReview[choice.data];
}
