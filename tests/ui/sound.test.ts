import { afterEach, expect, test, vi } from "vitest";
import { createPlayer } from "../../src/ui/audio/player";
import { RATE, score } from "../../src/ui/audio/score";

afterEach(() => vi.unstubAllGlobals());

test.each(["opening", "return", "intercom", "paper"] as const)("%s has a finite, audible, bounded signal", (cue) => {
  const samples = score(cue);
  const peak = samples.reduce((max, n) => Math.max(max, Math.abs(n)), 0);
  expect(peak).toBeGreaterThan(0.04);
  expect(peak).toBeLessThan(0.6);
  expect(Math.abs(samples.at(-1)!)).toBeLessThan(0.001);
  expect(samples.length / RATE).toBeLessThanOrEqual(cue === "paper" || cue === "intercom" ? 0.7 : 7);
});

test("muting one channel leaves the other alone and hiding silences both", () => {
  const sources: { stop: ReturnType<typeof vi.fn> }[] = [];
  const close = vi.fn(async () => {});
  vi.stubGlobal("AudioContext", class {
    state = "running";
    close = close;
    createBufferSource() {
      const source = { stop: vi.fn(), start: vi.fn(), connect: vi.fn(), disconnect: vi.fn() };
      sources.push(source);
      return source;
    }
    createBuffer(_channels: number, length: number) {
      return { getChannelData: () => new Float32Array(length) };
    }
  });
  const page = { hidden: false };
  vi.stubGlobal("document", page);
  const failure = vi.fn();
  const player = createPlayer(failure);
  expect(sources).toHaveLength(0);
  player.play("opening");
  player.play("paper");
  player.stop("music");
  expect(sources[0]!.stop).toHaveBeenCalledOnce();
  expect(sources[1]!.stop).not.toHaveBeenCalled();
  page.hidden = true;
  player.silence();
  player.play("intercom");
  expect(sources[1]!.stop).toHaveBeenCalledOnce();
  expect(sources).toHaveLength(2);
  player.dispose();
  expect(close).toHaveBeenCalledOnce();
  expect(failure).not.toHaveBeenCalled();
});

test("audio is optional when the browser rejects playback", () => {
  vi.stubGlobal("document", { hidden: false });
  vi.stubGlobal("AudioContext", class { constructor() { throw new Error("Unavailable"); } });
  const failure = vi.fn();
  const player = createPlayer(failure);
  expect(() => player.play("opening")).not.toThrow();
  expect(failure).toHaveBeenCalledOnce();
});
