import { useState } from "react";
import type { Meeting, PublicAdviser, PublicScenario, Recall } from "../../content";
import type { AdviserId } from "../../engine";
import { Portrait } from "./Portrait";
import { ADVISER_ORDER, formatMonth } from "../format";

interface Props {
  scenario: PublicScenario;
  meeting: Meeting;
  advisers: PublicAdviser[];
  recall?: Recall;
}

function Speaker({ adviser }: { adviser: PublicAdviser }) {
  return (
    <span className="flex flex-wrap items-center gap-2.5">
      <Portrait id={adviser.id} size="size-16 @xl:size-20" />
      <span className="min-w-24 flex-1">
        <span className="block text-sm font-semibold">{adviser.name}</span>
        <span className="block text-xs">{adviser.role}</span>
      </span>
    </span>
  );
}

function Argument({ adviser, meeting, scenario }: Omit<Props, "advisers"> & { adviser: PublicAdviser }) {
  const { stance, recommends } = scenario.advisers[adviser.id];
  const voice = meeting.voices[adviser.id];
  const choice = scenario.choices.find((c) => c.id === recommends);
  return (
    <article className="min-w-0 border-t-2 border-accent bg-canvas/50 p-4">
      <h3 className="text-sm text-accent">{adviser.name}</h3>
      <blockquote className="my-3">“{stance}”</blockquote>
      <p className="text-sm"><strong>Backs {recommends}.</strong> {choice?.text}</p>
      <details className="mt-3 border-t border-rule">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-accent">{voice.ask}</summary>
        <p className="text-sm">“{voice.reply}”</p>
      </details>
    </article>
  );
}

/** Questioning advisers is local reading state. No action is sent to the simulation. */
export function AdviserMeeting({ meeting, scenario, advisers, recall }: Props) {
  const [selected, setSelected] = useState<AdviserId[]>([]);
  const person = (id: AdviserId) => advisers.find((adviser) => adviser.id === id)!;

  function toggle(id: AdviserId) {
    setSelected((current) => current.includes(id)
      ? current.filter((other) => other !== id)
      : [...current.slice(-1), id]);
  }

  return (
    <div className="space-y-5">
      <header className="border-l-2 border-accent pl-4">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Prime Minister’s office</p>
        <p className="mt-2">{meeting.situation}</p>
        <p className="mt-2 text-lg font-semibold">{meeting.prompt}</p>
      </header>

      {recall && (
        <section aria-label="Your previous decision" className="border border-rule p-4">
          <h2 className="flex items-center gap-3 text-sm"><Portrait id={recall.speaker} />{person(recall.speaker).name}</h2>
          <blockquote className="mt-2 text-lg">“{recall.prompt}”</blockquote>
          <details className="mt-2">
            <summary className="cursor-pointer py-2 text-sm font-semibold text-accent">
              Read your {formatMonth(recall.date)} decision
            </summary>
            <p className="mt-1 border-l-2 border-ink pl-3 text-sm">Option {recall.signed.id}. {recall.signed.text}</p>
          </details>
        </section>
      )}

      <section aria-label="Advisers">
        <h2 className="text-xl">Who do you want to question?</h2>
        <p className="mt-1 text-sm text-muted">Choose one adviser or compare two. You can also go straight to your forecast.</p>
        <div className="mt-3 grid gap-2 @min-[30rem]:grid-cols-2">
          {ADVISER_ORDER.map((id) => {
            const on = selected.includes(id);
            return (
              <button type="button" key={id} aria-pressed={on} aria-controls="adviser-arguments"
                className={`relative cursor-pointer border p-3 text-left ${on
                  ? "border-accent bg-accent text-on-accent" : "border-rule hover:border-accent hover:bg-canvas/40"}`}
                onClick={() => toggle(id)}>
                <span className="block pr-5"><Speaker adviser={person(id)} /></span>
                <span aria-hidden="true" className="absolute top-2 right-3 font-mono text-lg">{on ? "−" : "+"}</span>
                <span className="mt-2 block text-sm">{meeting.voices[id].position}</span>
              </button>
            );
          })}
        </div>
        <div id="adviser-arguments" aria-live="polite">
          {selected.length > 0 && (
            <>
              <p className="my-3 text-sm text-muted">
                {selected.length === 2
                  ? "Choose another adviser to replace the first, or deselect either name."
                  : "Choose a second adviser to compare their arguments."}
              </p>
              <div className={selected.length === 2 ? "grid gap-3 @min-[30rem]:grid-cols-2" : ""}>
                {selected.map((id) => <Argument key={id} adviser={person(id)} scenario={scenario} meeting={meeting} />)}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
