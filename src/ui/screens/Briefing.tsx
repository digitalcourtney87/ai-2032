import { SCENARIO_PLATES } from "../art/plates";
import { AdviserMeeting } from "../components/AdviserMeeting";
import { pub } from "../useGame";
import { Assessment, BriefingContent } from "../components/BriefingContent";
import { Button } from "../components/Button";
import { NewsBulletin } from "../components/NewsBulletin";
import { Figure } from "../components/Figure";
import type { Meeting, PublicScenario, Recall } from "../../content";
import type { DisplayedState } from "../../engine";

import { LookingBack } from "../components/Story";
import type { StoryRecord } from "../story";

interface Props {
  record?: StoryRecord;
  view: DisplayedState;
  bulletin?: boolean;
  meeting?: Meeting;
  recall?: Recall;
  scenario: PublicScenario;
  onContinue: () => void;
}

/** Step 1 of the turn: the situation, the evidence, four adviser positions, and who backs which option. */
export function Briefing({ view, scenario, onContinue, meeting, recall, bulletin, record }: Props) {
  const plate = SCENARIO_PLATES[scenario.id];
  const final = scenario.id === "threshold-2032";
  const previous = final ? "attribution-gap" : "open-weight-release";
  const returning = (final || scenario.id === "sandbagging-finding") && record?.some(item => item.scenarioId === previous);

  if (meeting) {
    return (
      <div className="@container space-y-5">
        <AdviserMeeting meeting={meeting} scenario={scenario} advisers={pub.advisers} recall={recall} />
        <Assessment view={view} scenario={scenario} />
        <details className="border-y border-rule">
          <summary className="cursor-pointer py-3 font-semibold">Full briefing, options and evidence</summary>
          <div className="space-y-4 pb-4">
            {plate && <Figure {...plate} />}
            <BriefingContent view={view} scenario={scenario} omitAssessment />
          </div>
        </details>
        <Button onClick={onContinue}>Continue to your forecast</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {plate && (bulletin ? <NewsBulletin plate={plate} date={scenario.date} /> : <Figure {...plate} />)}
      <BriefingContent view={view} scenario={scenario} memoriesInStory={Boolean(returning && final)}>
        {returning && record && <LookingBack record={record} final={final} view={view} content={pub} />}
      </BriefingContent>
      <Button onClick={onContinue}>Continue to your forecast</Button>
    </div>
  );
}
