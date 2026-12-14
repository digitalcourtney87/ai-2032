import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { challengeFor, loadContent, meetingFor, publicContent, recallFor } from "../../src/content";
import { createSession } from "../../src/ui/session";
import { consequencesOf } from "../../src/ui/consequences";
import { AdviserMeeting } from "../../src/ui/components/AdviserMeeting";

const content = loadContent();
const pub = publicContent(content);
const session = createSession(content);
const january = pub.scenarios["attribution-gap"]!;
const september = pub.scenarios["open-weight-release"]!;

describe("optional adviser meetings", () => {
  test("only the first two scenarios have dialogue, covering every adviser and option", () => {
    expect(Object.keys(pub.scenarios).filter(meetingFor).sort()).toEqual([january.id, september.id]);
    for (const scenario of [january, september]) {
      const meeting = meetingFor(scenario.id)!;
      expect(Object.keys(meeting.voices).sort()).toEqual(pub.advisers.map((a) => a.id).sort());
      expect(Object.keys(meeting.challenges)).toEqual(scenario.choices.map((c) => c.id));
      for (const choice of scenario.choices) expect(challengeFor(meeting, choice.id)).toMatch(/\?$/);
      const markup = renderToStaticMarkup(createElement(AdviserMeeting, { scenario, meeting, advisers: pub.advisers }));
      expect(markup.match(/aria-pressed="false"/g)).toHaveLength(4);
      expect(markup).not.toContain("Your previous decision");
      expect(markup).not.toContain("%");
    }
  });

  test.each([["A", "shah"], ["B", "okafor"], ["C", "chen"], ["D", "harcourt"]])(
    "a signed %s prompts %s in September, without changing the run",
    (choice, speaker) => {
      const forecast = session.forecast(session.start("DESK-1"), 0.35);
      const next = session.completeNonFinal(session.decide(forecast, choice!), "provenance");
      const beforeReading = JSON.stringify(next);
      const turn = next.completed!;
      const result = consequencesOf(turn.before, turn.after, turn, pub);
      const id = turn.after.current!.scenarioId;
      const recall = recallFor(id, pub.scenarios[turn.scenarioId], result.chose?.id)!;
      expect(recall.speaker).toBe(speaker);
      expect(recall.signed.id).toBe(choice);
      expect(recall.signed.text).toBe(result.chose!.text);
      const markup = renderToStaticMarkup(createElement(AdviserMeeting, {
        scenario: september, meeting: meetingFor(id)!, advisers: pub.advisers, recall,
      }));
      expect(markup).toContain("Read your January 2027 decision");
      expect(markup).toContain(recall.signed.text);
      expect(markup).toContain(recall.prompt);
      expect(JSON.stringify(next)).toBe(beforeReading);
      const third = session.completeNonFinal(session.decide(session.forecast(next, 0.4), "A"), "evaluation");
      expect(meetingFor(third.completed!.after.current!.scenarioId)).toBeUndefined();
    },
  );

  test("never invent a record for a missing, mismatched or reset turn", () => {
    expect(recallFor(september.id, january, undefined)).toBeUndefined();
    expect(recallFor(september.id, january, "E")).toBeUndefined();
    expect(recallFor(september.id, september, "A")).toBeUndefined();
    expect(recallFor(january.id, january, "A")).toBeUndefined();
    expect(recallFor(september.id, undefined, "A")).toBeUndefined();
  });
});
