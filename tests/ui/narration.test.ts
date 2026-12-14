import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import { graduateBulletin, loadContent, publicContent } from "../../src/content";
import { createNarration, initialPlayback } from "../../src/ui/audio/narration";
import { recordingFor } from "../../src/ui/audio/recordings";
import { NewsBulletin } from "../../src/ui/components/NewsBulletin";
import { exampleActions, exampleSeed } from "../../src/ui/crisisPreview";
import { createSession } from "../../src/ui/session";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const script = graduateBulletin.map(shot => ({ ...shot, src: recordingFor(shot.line) }));
function setup() {
  vi.useFakeTimers();
  const audio = {
    src: "", currentTime: 0,
    onended: null as (() => void) | null,
    onerror: null as (() => void) | null,
    play: vi.fn(async () => {}),
    pause: vi.fn(),
    load: vi.fn(),
    removeAttribute: vi.fn(),
  };
  const create = vi.fn(function () { return audio; });
  vi.stubGlobal("Audio", create);
  let state = initialPlayback;
  const player = createNarration(next => { state = next; });
  return { audio, player, create, current: () => state };
}

test("the sample uses the real October briefing and exposes every shot before playback", () => {
  const content = loadContent();
  const api = createSession(content);
  const sample = api.apply(api.start(exampleSeed), exampleActions("bulletin"));
  expect(sample.completed!.after.current!.scenarioId).toBe("graduate-collapse");
  const scenario = publicContent(content).scenarios["graduate-collapse"]!;
  const markup = renderToStaticMarkup(createElement(NewsBulletin, {
    date: scenario.date, plate: { src: "office.webp", width: 960, height: 540, caption: "Office" },
  }));
  expect(markup).toContain("October 2028");
  expect(markup).toContain("Fictional bulletin");
  for (const shot of script) {
    expect(markup).toContain(shot.line);
    expect(markup).toContain(shot.visual);
  }
  expect(script[1]!.duration).toEqual(script[2]!.duration);
  expect(markup).not.toContain("checked");
});

test("captions run for fifteen seconds excluding paused time, without a speech call", () => {
  const { create, player, current } = setup();
  player.start(script, false);
  vi.advanceTimersByTime(5200);
  player.pause();
  vi.advanceTimersByTime(20000);
  expect(current()).toMatchObject({ status: "paused", index: 1 });
  player.resume();
  vi.advanceTimersByTime(9799);
  expect(current()).toMatchObject({ status: "playing", index: 3 });
  vi.advanceTimersByTime(1);
  expect(current().status).toBe("finished");
  expect(create).not.toHaveBeenCalled();
});

test("all seven recordings match the displayed lines including the alternate Harcourt route", () => {
  const api = createSession(loadContent());
  const memories = (id: "incident" | "release") =>
    api.apply(api.start(exampleSeed), exampleActions(id)).completed!.after.current!.adviserMemory;
  const pact = memories("incident");
  const alternate = memories("release");
  expect(alternate.shah).toBeNull();
  expect(recordingFor(pact.shah!)).toContain("incident-shah-pact.mp3");
  expect(recordingFor(pact.harcourt!)).toContain("incident-harcourt-pact.mp3");
  expect(recordingFor(alternate.harcourt!)).toContain("incident-harcourt-release.mp3");
  script.forEach((shot, i) => expect(shot.src).toContain("jobs-0" + (i + 1)));
  expect(recordingFor("Unrecorded line")).toBeUndefined();
});

test("a long take finishes before the next caption, a shorter one retains its full reading time", () => {
  const { audio, player, create, current } = setup();
  player.start(script, true);
  expect(audio.src).toBe(script[0]!.src);
  vi.advanceTimersByTime(4440);
  expect(current().index).toBe(0);
  audio.onended!();
  expect(audio.src).toBe(script[1]!.src);
  vi.advanceTimersByTime(3160);
  audio.onended!();
  vi.advanceTimersByTime(839);
  expect(current().index).toBe(1);
  vi.advanceTimersByTime(1);
  expect(current().index).toBe(2);
  expect(create).toHaveBeenCalledOnce();
  player.stop();
  vi.runAllTimers();
  expect(current()).toMatchObject({ status: "finished", index: 3 });
  expect(audio.play).toHaveBeenCalledTimes(3);
  expect(audio.removeAttribute).toHaveBeenCalledWith("src");
});

test("pause keeps the audio playhead and stale events cannot advance a replacement", () => {
  const { audio, player, current } = setup();
  player.start([{ src: "first", duration: 0 }], true);
  const late = audio.onended!;
  player.start([{ src: "second", duration: 0 }], true);
  late();
  expect(current().status).toBe("playing");
  audio.currentTime = 2.35;
  player.pause();
  vi.advanceTimersByTime(30000);
  expect(current().status).toBe("paused");
  player.resume();
  expect(audio.currentTime).toBe(2.35);
  expect(audio.src).toBe("second");
  expect(audio.play).toHaveBeenCalledTimes(3);
  player.dispose();
  expect(audio.onended).toBeNull();
  expect(audio.load).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
});

test("pausing in the quiet gap never restarts a completed clip", () => {
  const { audio, player, current } = setup();
  player.start(script, true);
  vi.advanceTimersByTime(3200);
  audio.onended!();
  player.pause();
  vi.advanceTimersByTime(4000);
  player.resume();
  expect(audio.play).toHaveBeenCalledOnce();
  vi.advanceTimersByTime(300);
  expect(current().index).toBe(1);
});

test.each(["absent", "rejected", "failed", "stalled"])("%s media finishes with captions", async mode => {
  const { audio, player, current } = setup();
  if (mode === "absent") vi.stubGlobal("Audio", undefined);
  if (mode === "rejected") audio.play.mockRejectedValueOnce(new Error("Unavailable"));
  player.start(script, true);
  if (mode === "failed") audio.onerror!();
  await vi.runAllTimersAsync();
  expect(current()).toEqual({ status: "finished", index: 3, unavailable: true });
  expect(audio.play).toHaveBeenCalledTimes(mode === "absent" ? 0 : 1);
});
