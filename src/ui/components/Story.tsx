import { Portrait } from "./Portrait";
import { reflection, type PublicContent } from "../../content";
import type { DisplayedState } from "../../engine";
import { formatMonth } from "../format";
import type { StoryRecord } from "../story";

function EarlierChoice({ entry }: { entry: StoryRecord[number] }) {
  return (
    <div className="border-l-2 border-rule pl-3 text-sm">
      <p className="font-mono text-xs text-muted">{formatMonth(entry.date)} · Option {entry.choiceId}</p>
      <p className="mt-1">{entry.choice}</p>
    </div>
  );
}

export function LookingBack({ record, final, view, content }: {
  record: StoryRecord;
  final: boolean;
  view: DisplayedState;
  content: PublicContent;
}) {
  const entry = record.find(item => item.scenarioId === (final ? "attribution-gap" : "open-weight-release"));
  if (!entry) return null;
  const saved = record.filter(item => item.question);
  const memories = final ? content.advisers.filter(a => view.current?.adviserMemory[a.id]) : [];
  return (
    <section className="space-y-4 border-y border-rule py-4" aria-label={final ? "The final meeting" : "An earlier decision"}>
      <div>
        <h2 className="font-mono text-xs uppercase tracking-widest text-accent">
          {entry.speakerId && <Portrait id={entry.speakerId} size="mr-3 size-12" />}
          {final ? "Prime Minister · The final meeting" : entry.speaker}
        </h2>
        <blockquote className="mt-2 text-lg">“{entry.prompt}”</blockquote>
      </div>
      <EarlierChoice entry={entry} />
      {memories.map(adviser => (
        <div key={adviser.id}>
          <h3 className="flex items-center gap-3 text-sm"><Portrait id={adviser.id} />{adviser.name} on the 2030 tests</h3>
          <blockquote className="mt-1">“{view.current?.adviserMemory[adviser.id]}”</blockquote>
        </div>
      ))}
      {final && saved.length > 0 && (
        <aside className="space-y-3 bg-canvas/50 p-4" aria-label="Private questions">
          <h3 className="text-sm">From your private notes</h3>
          {saved.map(item => (
            <div key={item.turn}>
              <p className="font-mono text-xs text-muted">{formatMonth(item.date)}</p>
              <p>{item.question}</p>
            </div>
          ))}
        </aside>
      )}
    </section>
  );
}

export function Handover({ record, onCompare }: { record: StoryRecord; onCompare: (index: number) => void }) {
  const first = record.find(item => item.scenarioId === "attribution-gap");
  const last = record.find(item => item.scenarioId === "threshold-2032");
  if (!first || !last) return null;
  const revisit = record.filter(item => item === first || item.question);
  return (
    <section className="mt-6 space-y-4 border-t-2 border-ink pt-4" aria-label="Your handover">
      <h2 className="text-xl">One last question from the Prime Minister</h2>
      <EarlierChoice entry={last} />
      <blockquote className="text-lg">“{last.prompt}”</blockquote>
      <div className="space-y-4 bg-canvas/50 p-4">
        <h3>{reflection}</h3>
        {revisit.map(item => (
          <div key={item.turn}>
            <EarlierChoice entry={item} />
            {item.question && (
              <p className="mt-2 text-sm"><strong>Your private question</strong><br />{item.question}</p>
            )}
            <button type="button" className="min-h-11 cursor-pointer text-left text-sm font-semibold text-accent underline underline-offset-4"
              onClick={() => onCompare(item.turn - 1)}>
              Reconsider your {formatMonth(item.date)} decision
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
