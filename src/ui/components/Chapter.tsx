import type { Ref } from "react";
import type { PublicContent } from "../../content";
import type { SignedChoice } from "../crisisPreview";
import { formatMonth } from "../format";
import futures from "../art/futures.jpg";

// Only a published, scheduled date can change the year. Ignore interludes
// even if a data file happens to have a placeholder month for one.
export function yearChange(content: PublicContent, signed: SignedChoice[], current: string) {
  if (!content.sequence.includes(current)) return;
  const date = content.scenarios[current]?.date;
  const prior = signed.slice().reverse().find(item => content.sequence.includes(item.scenarioId));
  const previous = prior && content.scenarios[prior.scenarioId]?.date;
  if (!date || !previous || date.slice(0, 4) === previous.slice(0, 4)) return;
  return { previous, date };
}

export function Chapter({ previous, date }: { previous: string; date: string }) {
  return (
    <div className="chapter mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-wider">
      <time dateTime={previous} className="text-muted">{formatMonth(previous)}</time>
      <span aria-hidden="true" className="chapter-rule min-w-6 flex-1 border-t border-accent" />
      <time dateTime={date} className="bg-accent px-2 py-1 font-semibold text-on-accent">{formatMonth(date)}</time>
    </div>
  );
}

// The artwork contains five horizontal engravings. Keep the cut just
// inside the top and bottom edges of each row, including at fractional zoom.
export const landscapes: Record<string, { position: string; alt: string }> = {
  "responsible-ai-power": { position: "0.3%", alt: "Westminster and the City skyline share the banks of the Thames." },
  fortress: { position: "25.15%", alt: "A coastal fortress overlooks a busy shipping lane." },
  "deregulated-frontier": { position: "50%", alt: "Tower cranes rise above a commuter train and new offices." },
  "dependent-state": { position: "74.85%", alt: "A vast data centre dwarfs the town hall next door." },
  "unknown-frontier": { position: "99.7%", alt: "Radio telescopes turn towards a starry sky over the hills." },
};

export function Finale({ id, title, heading }: { id: string; title: string; heading: Ref<HTMLHeadingElement> }) {
  const landscape = landscapes[id];
  return (
    <div className="finale -mx-4 -mt-6 bg-[#17283c] text-[#fcf5e6] sm:-mx-8 sm:-mt-8">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 font-mono text-xs uppercase tracking-widest sm:px-8">
        <span>United Kingdom</span>
        <span>October 2032 decision · Outlook to October 2034</span>
      </div>
      {landscape && (
        <img className="finale-scene block aspect-[4.1] w-full object-cover"
          src={futures} style={{ objectPosition: `50% ${landscape.position}` }} alt={landscape.alt} />
      )}
      <div className="px-4 py-5 sm:px-8 sm:py-7">
        <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em]">
          Your record <span aria-hidden="true" className="finale-rule flex-1 border-t border-current" /> 2027–2032
        </p>
        <h1 ref={heading} tabIndex={-1} className="mt-2 text-3xl tracking-tight outline-none sm:text-5xl">{title}</h1>
      </div>
    </div>
  );
}
