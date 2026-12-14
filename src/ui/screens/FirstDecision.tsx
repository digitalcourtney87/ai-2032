import { useState } from "react";
import { Button } from "../components/Button";
import {
  backersLine, forecastRecap, remainingLine, STILL_OPEN_NOTE, stopHereNote, THINK_IT_OVER, WHAT_NEXT_NOTE, whoBacksWhat, worldLink,
} from "../copy";
import { playtest, pub } from "../useGame";
import type { PublicScenario } from "../../content";
import type { TurnConsequences } from "../consequences";

interface Props {
  consequences: TurnConsequences;
  /** The scenario played on turn 1. */
  scenario: PublicScenario;
  turn: number;
  compact?: boolean;
  question?: string;
  seedCode: string;
  onContinue: () => void;
  onRestart: () => void;
}

/** Brings the Stop here panel into view as it opens, without scrolling the focused toggle off screen (400% zoom). Instant, so reduced motion holds. */
const revealPanel = (panel: HTMLElement | null) => {
  if (!panel) return;
  panel.scrollIntoView({ block: "nearest" });
  document.querySelector<HTMLElement>('[aria-controls="stop-here"]')?.scrollIntoView({ block: "nearest" });
};

/**
 * The five-minute taster (DECISIONS.md F6): a one-time pause after turn 1's consequences.
 * It is not a turn step. The choice comes first: Keep going plays on in the same game; Stop here
 * offers a link to play this world with a friend, from the start, which is not saved progress.
 * Below it: every option with its backers, then the question still open and two questions to
 * think over. The measured changes are not repeated: the consequences screen has just shown them.
 * Reads only displayed() snapshots and public content.
 */
export function FirstDecision({ compact, question, consequences, scenario, turn, seedCode, onContinue, onRestart }: Props) {
  const [stopping, setStopping] = useState(false);
  const [copied, setCopied] = useState<"done" | "failed" | null>(null);
  const rows = whoBacksWhat(scenario, scenario.choices, pub.advisers);
  const offline = window.location.protocol === "file:";
  const link = offline ? seedCode : worldLink(`${window.location.origin}${window.location.pathname}`, window.location.search, seedCode);

  const options = (
    <ul className="mt-3 space-y-3">
      {rows.map((row) => {
        const mine = row.id === consequences.chose?.id;
        return (
          <li key={row.id} className={`border-l-2 pl-4 ${mine ? "border-ink" : "border-transparent"}`}>
            <span className="font-semibold">
              Option {row.id}
              {mine ? " (your choice)" : ""}.
            </span>{" "}
            {row.text}
            <span className="mt-0.5 block text-sm text-muted">{backersLine(row.backers)}</span>
          </li>
        );
      })}
    </ul>
  );

  async function copyLink() {
    // No network call: the link goes to the clipboard and nowhere else (DECISIONS.md, decision 11).
    try {
      await navigator.clipboard.writeText(link);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <div className="space-y-8">
      <section aria-labelledby="pause-next">
        <h2 id="pause-next" className="text-xl">What happens next</h2>
        <p className="mt-3 font-semibold">{remainingLine(pub.totalTurns, turn)}</p>
        <p className="mt-2 text-sm">{WHAT_NEXT_NOTE}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button onClick={onContinue}>Keep going</Button>
          <Button
            variant="quiet"
            aria-expanded={stopping}
            aria-controls={stopping ? "stop-here" : undefined}
            onClick={() => {
              setStopping(!stopping);
              setCopied(null);
            }}
          >
            Stop here
          </Button>
        </div>
      </section>

      {stopping && playtest && (
        <section id="stop-here" ref={revealPanel} aria-labelledby="stop-here-heading" className="border border-ink p-5">
          <h2 id="stop-here-heading" className="text-xl">Thanks for playing</h2>
          <p className="mt-2">You can finish here. Your first decision is below.</p>
          <Button className="mt-4" variant="quiet" onClick={onRestart}>Back to the start</Button>
        </section>
      )}

      {stopping && !playtest && (
        <section id="stop-here" ref={revealPanel} aria-labelledby="stop-here-heading" className="border border-ink p-5">
          <h2 id="stop-here-heading" className="text-xl">Play the same world as a friend</h2>
          <p className="mt-2 text-sm">{offline ? "Share this seed code with someone who has the game. They start from the beginning." : stopHereNote(seedCode)}</p>
          <p className="mt-3 break-all font-mono text-xs" data-testid="world-link">{link}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button onClick={copyLink}>{offline ? "Copy seed code" : "Copy link to this world"}</Button>
            <Button variant="quiet" onClick={onRestart}>Back to the start</Button>
          </div>
          <p className="mt-2 text-sm">Back to the start opens the title page with a new world.</p>
          <p className="mt-2 text-sm" aria-live="polite">
            {copied === "done" ? (offline ? "Seed code copied." : "Link copied.") : copied === "failed" ? "Copying is blocked in this browser. Select the text above and copy it." : ""}
          </p>
        </section>
      )}

      <section aria-labelledby="pause-chose">
        <h2 id="pause-chose" className="text-xl">Your choice, and who backed each option</h2>
        {compact && consequences.chose ? (
          <>
            <p className="mt-3 border-l-2 border-ink pl-3">Option {consequences.chose.id}. {consequences.chose.text}</p>
            {question && (
              <p className="mt-3 bg-canvas/50 p-3"><strong className="text-sm">Your private question</strong><br />{question}</p>
            )}
            <details className="mt-3">
              <summary className="cursor-pointer py-2 font-semibold text-accent">Review all options and their backers</summary>
              {options}
            </details>
          </>
        ) : options}
      </section>

      {consequences.unknown && (
        <section aria-labelledby="pause-think">
          <h2 id="pause-think" className="text-xl">Think it over</h2>
          <p className="mt-3">{consequences.unknown.question}</p>
          {consequences.unknown.forecast !== null && <p className="mt-1 font-semibold">{forecastRecap(consequences.unknown.forecast)}</p>}
          <p className="mt-2 text-sm">{STILL_OPEN_NOTE}</p>
          <ul className="mt-4 list-disc space-y-2 pl-5">
            {THINK_IT_OVER.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
