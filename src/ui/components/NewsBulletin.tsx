import { useId } from "react";
import { graduateBulletin as shots } from "../../content";
import type { Plate } from "../art/plates";
import { recordingFor } from "../audio/recordings";
import { useNarration } from "../audio/useNarration";
import { formatMonth } from "../format";
import { Button } from "./Button";

const script = shots.map(shot => ({ duration: shot.duration, src: recordingFor(shot.line) }));

/** Two cutaways, drawn in ink and paper. The last frame also works as a still. */
function Cutaway({ cv }: { cv: boolean }) {
  const pattern = useId();
  return (
    <svg viewBox="0 0 360 200" fill="var(--paper)" stroke="currentColor" strokeWidth="1.5"
      className="h-full w-full bg-canvas" aria-hidden="true">
      <defs>
        <pattern id={pattern} patternUnits="userSpaceOnUse" width="5" height="5">
          <path d="M0 5 5 0" opacity=".18" strokeWidth="1" />
        </pattern>
      </defs>
      <path fill={`url(#${pattern})`} stroke="none" d="M0 0H360V200H0Z" />
      <g transform={cv ? "translate(14 0)" : "rotate(-6 180 100)"}>
        {cv ? (
          <path d="M58 83 166 12 274 83V186H58Z" fill="var(--canvas)" />
        ) : (
          <g>
            <path d="M84 29H265V185H84Z" fill="var(--ink)" />
            {[6, 3, 0].map(n => <path key={n} transform={`translate(${n} ${n})`} d="M79 24H258V178H79Z" />)}
          </g>
        )}
        <g className={cv ? "bulletin-cv" : undefined}>
          <path d="M86 17H254V172H86Z" />
          <text x="103" y="49" fontSize="20" fontWeight="600" fill="currentColor" stroke="none">{cv ? "CV" : "Report"}</text>
          <path d="M103 59H237" strokeWidth="3" />
          <path d="M103 72H228M103 79H237M103 86H197M103 102H235M103 109H223M103 116H237M103 123H191M103 139H218M103 146H174" />
        </g>
        {cv ? (
          <g>
            <path d="M58 83 166 144 274 83V186H58Z" />
            <path d="M58 186 149 135M274 186 183 135" />
            <path d="M58 83 166 144 274 83V186H58Z" fill={`url(#${pattern})`} />
          </g>
        ) : (
          <g className="bulletin-stamp" stroke="var(--accent)">
            <g transform="rotate(14 223 128)">
              <rect x="151" y="108" width="140" height="39" strokeWidth="3" />
              <rect x="155" y="112" width="132" height="31" />
              <text x="221" y="134" textAnchor="middle" fontSize="19" className="font-mono"
                fontWeight="600" letterSpacing="2" stroke="none" fill="var(--accent)">REVIEWED</text>
            </g>
          </g>
        )}
      </g>
    </svg>
  );
}

export function NewsBulletin({ plate, date }: { plate: Plate; date: string }) {
  const { player, status, index, unavailable } = useNarration();
  const current = shots[index]!;
  const playing = status === "playing";
  const active = playing || status === "paused";
  const label = playing ? "Pause" : active ? "Resume" : status === "finished" ? "Replay with voices" : "Play with voices";
  return (
    <section aria-label="Graduate jobs bulletin" className="@container border border-rule">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-accent px-4 py-2 font-mono text-xs uppercase tracking-wider text-on-accent">
        <h2 className="flex items-center gap-2">
          <svg width="21" height="18" viewBox="0 0 21 18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M1 7v4M6 3v12M11 0v18M16 4v10M21 6v6" />
          </svg>
          Fictional bulletin
        </h2>
        <span>{formatMonth(date)}</span>
      </div>
      <div className="grid bg-ink text-paper @lg:grid-cols-[42%_1fr]">
        <div key={index} data-playing={playing} className="bulletin-scene relative h-36 overflow-hidden text-ink @lg:h-auto @lg:min-h-48">
          <div className="absolute inset-0">
            {current.speaker === "Presenter"
              ? <img src={plate.src} width={plate.width} height={plate.height} alt={plate.caption} className="figure-raster h-full w-full object-cover" />
              : <Cutaway cv={current.speaker === "Graduate"} />}
          </div>
        </div>
        <div className="flex min-h-44 flex-col justify-center gap-2 px-5 py-4">
          <p className="font-mono text-xs uppercase tracking-widest">
            {status === "idle" ? "Work & economy" : current.speaker}
          </p>
          <p className={status === "idle" ? "text-2xl font-semibold leading-tight" : "text-lg leading-snug"}>
            {status === "idle" ? "Where have the entry-level jobs gone?" : current.line}
          </p>
        </div>
      </div>
      <div className="flex gap-1 bg-paper" aria-hidden="true">
        {shots.map((shot, i) => <span key={shot.line} className={`h-1 flex-1 ${status !== "idle" && i <= index ? "bg-accent" : "bg-rule"}`} />)}
      </div>
      <div className="px-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
          <Button onClick={() => {
            if (playing) player.pause();
            else if (active) player.resume();
            else player.start(script, true);
          }}>{label}</Button>
          {active ? (
            <>
              <Button variant="quiet" onClick={player.stop}>Skip to end</Button>
              <span className="font-mono text-xs">{index + 1} / {shots.length}</span>
            </>
          ) : (
            <>
              <Button variant="quiet" onClick={() => player.start(script, false)}>Captions only</Button>
              <span className="text-xs text-muted">15 seconds with captions only, about 17 with voices</span>
            </>
          )}
        </div>
        {unavailable && <p role="status" className="pb-2 text-sm">Recording unavailable. Showing captions only.</p>}
        <details className="border-t border-rule">
          <summary className="cursor-pointer py-3 text-sm font-semibold text-accent">Read the illustrated transcript</summary>
          <ol className="space-y-4 pb-4">
            {shots.map(shot => (
              <li key={shot.line} className="flex items-start gap-3">
                <div aria-hidden="true" className="hidden aspect-video w-28 shrink-0 border border-rule @sm:block">
                  {shot.speaker === "Presenter" ? <img src={plate.src} alt="" className="figure-raster w-full" />
                    : <Cutaway cv={shot.speaker === "Graduate"} />}
                </div>
                <div>
                  <p className="text-sm text-muted">{shot.visual}</p>
                  <p><strong>{shot.speaker}</strong> “{shot.line}”</p>
                </div>
              </li>
            ))}
          </ol>
        </details>
      </div>
    </section>
  );
}
