import { Chapter, yearChange } from "./components/Chapter";
import { Illustrated } from "./components/Portrait";
// One page with view state, no router (handoff Section 2). The engine decides
// what is legal; this component only decides which screen shows it.

import { useEffect, useRef, useState } from "react";
import { meetingFor, recallFor } from "../content";
import { storyRecord } from "./story";
import { useSound } from "./audio/useSound";
import { exampleActions, exampleSeed, type Example } from "./crisisPreview";
import { CrisisBriefing } from "./components/CrisisBriefing";
import { SCENARIO_PLATES } from "./art/plates";
import { CrisisClock } from "./components/CrisisClock";
import { StatusPanel } from "./components/StatusPanel";
import { PAUSE_HEADING } from "./copy";
import { DEBRIEF_SECTIONS } from "./debrief/sections";
import { formatMonth } from "./format";
import { Briefing } from "./screens/Briefing";
import { Debrief } from "./screens/Debrief";
import { Decision } from "./screens/Decision";
import { FirstDecision } from "./screens/FirstDecision";
import { Forecast } from "./screens/Forecast";
import { Invest } from "./screens/Invest";
import { News } from "./screens/News";
import { Title } from "./screens/Title";
import { AppShell } from "./shell/AppShell";
import { consequencesOf } from "./consequences";
import { playtest, pub, useGame } from "./useGame";

/**
 * The interface's own steps. "briefing" and "news" are reading steps the engine has no phase for.
 * "pause" is the one-time stop after turn 1's news: the five-minute taster (DECISIONS.md section F).
 */
type Stage = "briefing" | "play" | "news" | "pause" | "debrief";

const STEPS = ["Briefing", "Forecast", "Decision", "Investment", "Consequences"] as const;
/** The debrief's rail is a table of contents: one link per section, in reading order. */
const DEBRIEF_STEPS = DEBRIEF_SECTIONS.map((section) => section.rail);
const DEBRIEF_HREFS = DEBRIEF_SECTIONS.map((section) => `#${section.id}`);
const PAUSE_STEPS = ["Taking stock"] as const;

function seedFromUrl(): string | null {
  return new URLSearchParams(window.location.search).get("seed");
}

const offline = window.location.protocol === "file:";
const pilot = playtest || new URLSearchParams(window.location.search).get("briefing") === "meeting"
  || document.documentElement.hasAttribute("data-meeting-preview");

export function App() {
  const [meetings, setMeetings] = useState(pilot);
  const [initialSeed, setInitialSeed] = useState(() => playtest ? null : seedFromUrl());
  const [example, setExample] = useState<Example | null>(null);
  const sound = useSound(meetings);
  const [keptTurns, setKeptTurns] = useState<number[]>([]);
  const { view, signed, completed, soundness, retrySoundness, start, reset, act, completeTurn, completeFinal, whatIf, unaffordable } = useGame();
  const record = meetings && !example ? storyRecord(pub, signed, keptTurns) : undefined;
  const [stage, setStage] = useState<Stage>("briefing");
  const heading = useRef<HTMLHeadingElement>(null);
  const consequences = completed ? consequencesOf(completed.before, completed.after, completed, pub) : null;

  // Move focus to the step heading whenever the step changes, for keyboard and screen-reader users.
  // Not on a first visit to the title: focusing its h1 by script on load draws the focus ring round
  // "AI 2032" for every visitor. Once any game has started, coming back to the title focuses it.
  const stepKey = view ? `${view.turn}:${view.phase}:${stage}` : "title";
  const started = useRef(false);
  useEffect(() => {
    if (stepKey !== "title") started.current = true;
    if (started.current) heading.current?.focus();
    window.scrollTo(0, 0);
  }, [stepKey]);

  /** "Play a new world" on the debrief, and Back to the start on the pause: keep a facilitator's edited assumptions, drop the seed for a new world. */
  function backToStart() {
    setKeptTurns([]);
    sound.reset();
    if (example) {
      setExample(null);
      reset();
      return;
    }
    const params = new URLSearchParams(window.location.search);
    setInitialSeed(null);
    params.delete("seed");
    const query = params.toString();
    if (!offline && !playtest) window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
    reset();
  }

  if (!view) {
    return (
      <AppShell sound={sound.controls}>
        <Title
          headingRef={heading}
          initialSeed={initialSeed}
          playtest={playtest}
          meetings={meetings}
          onModeChange={pilot && !playtest ? (enabled) => {
            sound.reset();
            setMeetings(enabled);
          } : undefined}
          onPreview={(id) => {
            setExample(id);
            setStage("briefing");
            start(exampleSeed);
            act(...exampleActions(id));
            if (id === "bulletin") sound.quiet();
            else sound.enterBriefing(true, false);
          }}
          onStart={(seedCode) => {
            // The seed code lives in the URL so a run can be shared and reproduced.
            const params = new URLSearchParams(window.location.search);
            params.set("seed", seedCode);
            params.delete("facilitator");
            if (!offline && !playtest) window.history.replaceState(null, "", `?${params.toString()}`);
            setStage("briefing");
            start(seedCode);
          }}
        />
      </AppShell>
    );
  }

  if (stage === "debrief") {
    return (
      <AppShell
        sound={sound.controls}
        chrome={{ turn: pub.totalTurns, totalTurns: pub.totalTurns, dateLabel: "Review to October 2034", seedCode: view.seedCode }}
        steps={DEBRIEF_STEPS}
        stepIndex={-1}
        stepsLabel="In this debrief"
        stepHrefs={DEBRIEF_HREFS}
      >
        <Debrief
          story={record ? { signed, keptTurns } : undefined}
          view={view}
          soundness={soundness}
          onRetrySoundness={retrySoundness}
          whatIf={whatIf}
          unaffordable={unaffordable}
          onRestart={backToStart}
        />
      </AppShell>
    );
  }

  if ((stage === "news" || stage === "pause") && (!completed || !consequences)) {
    throw new Error("News and the first-decision pause require a completed turn");
  }

  // The pause is not a turn step: it has its own shell, rail and h1, so the next turn's clock and rail are untouched.
  const pausedOn = stage === "pause" && completed ? pub.scenarios[completed.scenarioId] : undefined;
  if (pausedOn && completed && consequences) {
    return (
      <AppShell
        sound={sound.controls}
        skip={{ href: "#main", label: "Skip to the main content" }}
        chrome={{ turn: completed.turn, totalTurns: pub.totalTurns, dateLabel: formatMonth(pausedOn.date), seedCode: view.seedCode }}
        steps={PAUSE_STEPS}
        stepIndex={0}
        stepsLabel="Where you are"
      >
        <h1 ref={heading} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">
          {PAUSE_HEADING}
        </h1>
        <div className="mt-6">
          <FirstDecision
            consequences={consequences}
            scenario={pausedOn}
            compact={meetings}
            question={record?.find(item => item.turn === completed.turn)?.question}
            turn={completed.turn}
            seedCode={view.seedCode}
            onContinue={() => setStage("briefing")}
            onRestart={backToStart}
          />
        </div>
      </AppShell>
    );
  }

  const reporting = stage === "news" && completed && consequences;
  const scenarioId = reporting ? completed.scenarioId : view.current?.scenarioId;
  const scenario = scenarioId ? pub.scenarios[scenarioId] : undefined;
  if (!scenario) return null;

  const meeting = meetings ? meetingFor(scenario.id) : undefined;
  const recall = meeting && completed && !reporting
    ? recallFor(scenario.id, pub.scenarios[completed.scenarioId], consequences?.chose?.id)
    : undefined;
  const turn = reporting ? completed.turn : view.turn;
  const isInterrupt = !pub.sequence.includes(scenario.id);
  const stepIndex = stage === "briefing" ? 0 : stage === "news" ? 4 : view.phase === "forecast" ? 1 : view.phase === "decide" ? 2 : 3;
  const current = view.current;
  // The final decision takes no investment. While the news reports a turn, the engine has already
  // moved on: after the investment of the turn before the final one, `current` is the final turn,
  // and after the final decision it is cleared. So while reporting, the finished game is what marks
  // the final turn.
  const finalTurn = reporting ? completed.after.phase === "debrief" : Boolean(current?.isFinal);
  const visibleSteps = STEPS.filter((step) => !(step === "Investment" && finalTurn));
  const currentStep = STEPS[stepIndex] ?? "Briefing";
  const activeIndex = Math.max(0, visibleSteps.indexOf(currentStep));

  const urgent = meetings && scenario.isCrisis;
  const change = meetings && !example && stage === "briefing" && !isInterrupt
    ? yearChange(pub, signed, scenario.id) : undefined;
  const plate = urgent ? SCENARIO_PLATES[scenario.id] : undefined;
  const signing = meetings && stage === "play" && view.phase === "invest"
    ? scenario.choices.find((item) => item.id === current?.choiceId) : undefined;

  function toNews() {
    setStage("news");
  }

  return (
    <AppShell
      sound={sound.controls}
      skip={{ href: "#main", label: "Skip to the main content" }}
      chrome={{
        turn,
        totalTurns: pub.totalTurns,
        dateLabel: reporting && finalTurn ? "2032 decision and outlook" : isInterrupt ? "Unscheduled" : formatMonth(scenario.date),
        seedCode: view.seedCode,
      }}
      steps={visibleSteps}
      stepIndex={activeIndex}
      stepsLabel="Steps in this turn"
      // On the forecast and decision steps the briefing is folded at the foot of the page (BriefingRecap).
      stepHrefs={stage === "play" && (view.phase === "forecast" || view.phase === "decide") ? ["#briefing-recap"] : undefined}
      status={<StatusPanel view={reporting ? completed.after : view} before={reporting ? completed.before : null} />}
    >
      {example && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-2 text-sm">
          <p>Preview · Earlier decisions were made for you.</p>
          <button type="button" className="min-h-9 cursor-pointer font-semibold text-accent underline" onClick={backToStart}>Leave preview</button>
        </div>
      )}
      {change && <Chapter key={scenario.id} {...change} />}
      <div className={urgent ? "flex flex-wrap items-center justify-between gap-3 bg-ink p-4 text-paper sm:p-5" : undefined}>
        <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
          {scenario.isCrisis && (
            <div className="mb-3">
              <CrisisClock step={stepIndex} inverted={urgent} />
            </div>
          )}
          <h1 ref={heading} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">
            {scenario.title}
          </h1>
        </div>
        {plate && stage === "briefing" && (
          <img src={plate.src} width={plate.width} height={plate.height} alt={plate.caption}
            className="hidden w-1/3 max-w-52 invert mix-blend-screen lg:block dark:mix-blend-multiply dark:invert-0" />
        )}
      </div>

      <Illustrated.Provider value={meetings}>
        <div className="mt-6" key={stepKey}>
          {stage === "briefing" && (urgent
            ? <CrisisBriefing view={view} scenario={scenario} content={pub} signed={signed} onContinue={() => setStage("play")} />
            : <Briefing record={record} bulletin={meetings && scenario.id === "graduate-collapse"} meeting={meeting} recall={recall} view={view} scenario={scenario} onContinue={() => {
                sound.quiet();
                setStage("play");
              }} />)}
          {stage === "play" && view.phase === "forecast" && (
            <Forecast view={view} scenario={scenario} onForecast={(value) => act({ type: "FORECAST", value })} />
          )}
          {stage === "play" && view.phase === "decide" && (
            <Decision
              meeting={meeting}
              view={view}
              scenario={scenario}
              onBuyInfo={() => act({ type: "BUY_INFO" })}
              onDecide={(choiceId, keepQuestion) => {
                if (keepQuestion && meeting && !example) setKeptTurns(turns => [...turns, view.turn]);
                sound.sign();
                // The final decision takes no investment, so it resolves at once.
                if (current?.isFinal) {
                  completeFinal(choiceId);
                  toNews();
                } else act({ type: "DECIDE", choiceId });
              }}
            />
          )}
          {signing && (
            <div className="signed-policy mb-5 border-l-2 border-accent bg-canvas/50 px-4 py-3">
              <p className="font-mono text-xs uppercase tracking-widest text-accent">Signed · Option {signing.id}</p>
              <p className="mt-1 text-sm">{signing.text}</p>
              {keptTurns.includes(view.turn) && <p className="mt-2 text-sm font-semibold">Question kept for your final meeting.</p>}
            </div>
          )}
          {stage === "play" && view.phase === "invest" && (
            <Invest
              view={view}
              onInvest={(track) => {
                completeTurn(track);
                toNews();
              }}
            />
          )}
          {reporting && (
            <News
              headlineFirst={meetings}
              preview={Boolean(example)}
              consequences={consequences}
              over={completed.after.phase === "debrief"}
              resolvedTurn={completed.turn}
              onContinue={() => {
                if (example) return backToStart();
                if (completed.after.phase === "debrief") return setStage("debrief");
                if (completed.turn === 1) return setStage("pause");
                if (current) sound.enterBriefing(Boolean(pub.scenarios[current.scenarioId]?.isCrisis), current.isFinal);
                setStage("briefing");
              }}
            />
          )}
        </div>
      </Illustrated.Provider>
    </AppShell>
  );
}
