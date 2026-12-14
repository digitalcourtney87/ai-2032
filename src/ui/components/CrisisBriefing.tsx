import { Portrait } from "./Portrait";
import type { AdviserId, DisplayedState } from "../../engine";
import type { PublicContent, PublicScenario } from "../../content";
import { ADVISER_ORDER, formatMonth, TRACK_LABEL } from "../format";
import { PREPARED_UNBACKED } from "../copy";
import type { SignedChoice } from "../crisisPreview";
import { EvidenceTag } from "./EvidenceTag";
import { Icon } from "./Icon";
import { IntelFile } from "./IntelFile";
import { recordingFor } from "../audio/recordings";
import { useNarration } from "../audio/useNarration";
import { useState } from "react";
import { Button } from "./Button";

interface Props {
  view: DisplayedState;
  scenario: PublicScenario;
  content: PublicContent;
  signed: SignedChoice[];
  onContinue: () => void;
}

export function DecisionRecord({ signed, content }: Pick<Props, "signed" | "content">) {
  if (!signed.length) return null;
  return (
    <details className="border-y border-rule">
      <summary className="cursor-pointer py-3 text-sm font-semibold text-accent">Read earlier decisions ({signed.length})</summary>
      <ol className="divide-y divide-rule pb-2 text-sm">
        {signed.map(({ scenarioId, choiceId, turn }) => {
          const prior = content.scenarios[scenarioId]!;
          const option = prior.choices.find((item) => item.id === choiceId)!;
          return (
            <li key={turn} className="py-2">
              <span className="block font-mono text-xs text-muted">
                {content.sequence.includes(scenarioId) ? formatMonth(prior.date) : "Unscheduled"} · {prior.title}
              </span>
              {choiceId}. {option.text}
            </li>
          );
        })}
      </ol>
    </details>
  );
}

/** This reads only public requirements and the current status. Availability says nothing about success. */
function Readiness({ scenario, view }: Pick<Props, "scenario" | "view">) {
  const choice = scenario.choices.find((item) => item.unlock);
  const status = view.current?.choices.find((item) => item.id === choice?.id);
  if (!choice?.unlock || !status) return null;
  const { track, level } = choice.unlock;
  const label = TRACK_LABEL[track];
  const locked = status.status === "locked";
  return (
    <section className="border-l-2 border-accent bg-canvas/50 px-4 py-3" aria-label="Your preparation">
      <h2 className="flex items-center gap-2 text-sm">
        <Icon name={track} className="shrink-0" />{label} · Level {view.tracks[track]}
      </h2>
      <details className="mt-1">
        <summary className="cursor-pointer py-2 font-semibold text-accent">
          {track === "provenance" ? "Check what our service can do" : "Check our response options"}
        </summary>
        <p className="text-sm">Option {choice.id}. {choice.text}</p>
        <p className="mt-2 text-sm">
          {locked ? `Unavailable. This needs ${label} at level ${level}.`
            : status.status === "unaffordable"
              ? `You prepared for this, but it costs ${status.cost} Political Capital. You have ${view.politicalCapital}.`
              : `Your investment opened this option. It costs ${status.cost} Political Capital. You can still choose another response.`}
        </p>
        {track === "provenance" && !locked && <p className="mt-2 text-sm">A fast result could still be mistaken.</p>}
      </details>
    </section>
  );
}

export function CrisisBriefing({ scenario, view, content, signed, onContinue }: Props) {
  const ctx = view.current!;
  const report = view.intel.find((item) => item.turn === view.turn && item.source === "briefing" && item.scenarioId === scenario.id);
  const memories = ADVISER_ORDER.filter((id) => ctx.adviserMemory[id]);
  const positions = new Set(ADVISER_ORDER.map((id) => scenario.advisers[id].recommends)).size;
  const earlier = view.intel.filter((item) => item.turn < view.turn);
  return (
    <div className="space-y-5">
      <section aria-label="Situation report">
        <p className="text-lg">{scenario.briefing}</p>
        {report && (
          <div className="mt-3 border-l-2 border-accent pl-3">
            <h2 className="font-mono text-xs uppercase tracking-widest text-accent">Unconfirmed report</h2>
            <p className="mt-1">{report.text}</p>
          </div>
        )}
        <p className="mt-3 text-sm text-muted">You can’t commission analysis in a crisis. Take the time you need. The clock moves only when you advance.</p>
      </section>

      {memories.length > 0 && (
        <Recollections spoken={scenario.id === "incident-cyber"} quotes={memories.map((id) => ({
          id, name: content.advisers.find((a) => a.id === id)!.name, line: ctx.adviserMemory[id]!,
        }))} />
      )}
      <DecisionRecord content={content} signed={signed} />
      <Readiness scenario={scenario} view={view} />

      <section aria-label="Advisers">
        <h2 className="text-xl">What do we do now?</h2>
        <p className="my-2 text-sm text-muted">Your advisers are in open disagreement. They back {positions} different responses.</p>
        <div className="divide-y divide-rule border-y border-rule">
          {scenario.choices.map((choice) => {
            const status = ctx.choices.find((item) => item.id === choice.id)?.status;
            if (!status || status === "locked") return null;
            const backers = content.advisers.filter((adviser) => scenario.advisers[adviser.id].recommends === choice.id);
            return (
              <div key={choice.id} className="grid grid-cols-[2rem_1fr] gap-2 py-3">
                <span className="grid size-7 place-items-center border border-ink font-mono text-sm">{choice.id}</span>
                <div>
                  <h3 className="leading-snug">{choice.text}</h3>
                  {status === "unaffordable" && <p className="text-sm">You don’t have enough Political Capital for this option.</p>}
                  {!backers.length && <p className="mt-1 text-sm text-muted">{choice.unlock ? PREPARED_UNBACKED : "No adviser backs this option."}</p>}
                  {backers.map((adviser) => (
                    <details key={adviser.id}>
                      <summary className="cursor-pointer py-2 text-sm font-semibold text-accent"><Portrait id={adviser.id} size="mr-2 size-9" />{adviser.name} · {adviser.role}</summary>
                      <blockquote className="mb-2">“{scenario.advisers[adviser.id].stance}”</blockquote>
                    </details>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <EvidenceTag evidence={scenario.evidenceStrength} severity={scenario.severity} reduced />
      <IntelFile reports={earlier} heading="Earlier reports" collapsible />
      <Button onClick={onContinue}>Continue to your forecast</Button>
    </div>
  );
}

function Recollections({ spoken, quotes }: {
  spoken: boolean;
  quotes: { id: AdviserId; name: string; line: string }[];
}) {
  const { player, status, unavailable } = useNarration();
  const [selected, select] = useState("");
  return (
    <section aria-label="Earlier decisions under discussion">
      <h2 className="text-xl">What we decided then</h2>
      {spoken && <p className="mt-1 text-sm text-muted">{quotes.length > 1 ? "Listen to the advisers in either order." : "Listen to the adviser’s recollection."}</p>}
      {quotes.map(({ id, name, line }) => {
        const src = spoken && recordingFor(line);
        const active = id === selected && (status === "playing" || status === "paused");
        const label = active ? status === "playing" ? "Pause" : "Resume" : id === selected ? "Replay" : "Listen";
        return (
          <div className={`my-3 border-l-2 pl-3 ${active ? "border-accent bg-canvas/50" : "border-ink"}`} key={id}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-3 text-sm"><Portrait id={id} size="size-14" />{name}</h3>
              {src && (
                <div className="flex gap-3 pr-2 text-sm font-semibold text-accent">
                  <button type="button" className="min-h-10 cursor-pointer underline underline-offset-4"
                    aria-label={`${label} · ${name}`}
                    onClick={() => {
                      if (active) return status === "playing" ? player.pause() : player.resume();
                      select(id);
                      player.start([{ src, duration: 0 }], true);
                    }}>{label}</button>
                  {active && <button type="button" className="min-h-10 cursor-pointer" onClick={player.stop}>Stop</button>}
                </div>
              )}
            </div>
            <blockquote className="mt-1 pb-1">“{line}”</blockquote>
          </div>
        );
      })}
      {unavailable && <p role="status" className="text-sm text-muted">Recording unavailable. You can still read the adviser’s words above.</p>}
    </section>
  );
}
