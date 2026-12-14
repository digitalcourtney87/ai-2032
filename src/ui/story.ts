import { challengeFor, meetingFor, storyFor, type PublicContent } from "../content";
import type { DisplayedState } from "../engine";
import type { SignedChoice } from "./crisisPreview";

// Only the debrief can supply outcome history. Question bookmarks are turn numbers held
// by App for this run. Neither the engine nor the shared summary receives them.
export function storyRecord(content: PublicContent, signed: SignedChoice[], kept: number[], history?: DisplayedState["history"]) {
  return signed.flatMap(({ scenarioId, choiceId, turn }) => {
    const scene = storyFor(scenarioId, choiceId, history?.[turn - 1]?.succeeded);
    const scenario = content.scenarios[scenarioId];
    const choice = scenario?.choices.find(c => c.id === choiceId);
    if (!scene || !scenario || !choice) return [];
    const meeting = meetingFor(scenarioId);
    const speaker = "speaker" in scene ? scene.speaker : undefined;
    return [{
      scenarioId, choiceId, turn, date: scenario.date, choice: choice.text,
      prompt: scene.prompt,
      speakerId: speaker,
      speaker: content.advisers.find(a => a.id === speaker)?.name,
      question: meeting && kept.includes(turn) ? challengeFor(meeting, choiceId) : undefined,
    }];
  });
}

export type StoryRecord = ReturnType<typeof storyRecord>;
