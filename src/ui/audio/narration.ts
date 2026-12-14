// One player per mounted briefing. Only a user action can allocate audio.
export interface Line {
  src?: string;
  duration: number;
}

export interface Playback {
  index: number;
  status: "idle" | "playing" | "paused" | "finished";
  unavailable: boolean;
}

export const initialPlayback: Playback = { index: 0, status: "idle", unavailable: false };

export function createNarration(update: (state: Playback) => void) {
  let state = initialPlayback;
  let lines: Line[] = [];
  let spoken = false;
  let audio: HTMLAudioElement | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let deadline = 0;
  let remaining = 0;
  let midClip = false;
  let generation = 0;

  function emit(change: Partial<Playback>) {
    state = { ...state, ...change };
    update(state);
  }

  function interrupt() {
    generation++;
    clearTimeout(timer);
    if (audio) {
      audio.onended = audio.onerror = null;
      audio.pause();
    }
  }

  function dispose() {
    interrupt();
    if (audio) {
      audio.removeAttribute("src");
      audio.load();
      audio = undefined;
    }
  }

  function play(index: number, resume = false) {
    interrupt();
    const token = generation;
    const item = lines[index]!;
    if (!resume) {
      remaining = item.duration;
      midClip = spoken;
    }
    deadline = performance.now() + remaining;
    emit({ index, status: "playing" });

    function advance() {
      if (token !== generation) return;
      if (index + 1 < lines.length) play(index + 1);
      else {
        dispose();
        emit({ status: "finished" });
      }
    }

    // Every caption gets its minimum reading time, even for a short take.
    function waitForCaption() {
      const delay = deadline - performance.now();
      if (delay > 0) timer = setTimeout(advance, delay);
      else advance();
    }

    function endClip(failed: boolean) {
      if (token !== generation || !midClip) return;
      midClip = false;
      clearTimeout(timer);
      if (audio) {
        audio.onended = audio.onerror = null;
        audio.pause();
      }
      if (failed) {
        spoken = false;
        emit({ unavailable: true });
      }
      waitForCaption();
    }

    if (!midClip) return waitForCaption();
    if (!item.src) return endClip(true);
    try {
      // Reuse the user-activated element across the four bulletin shots.
      audio ??= new Audio();
      if (!resume) audio.src = item.src;
      audio.onended = () => endClip(false);
      audio.onerror = () => endClip(true);
      // Longest take is under ten seconds. Recover if the decoder stalls.
      timer = setTimeout(() => endClip(true), 20000);
      void audio.play().catch(() => endClip(true));
    } catch {
      endClip(true);
    }
  }

  return {
    start(script: Line[], withAudio: boolean) {
      if (!script.length) return;
      lines = script;
      spoken = withAudio;
      state = initialPlayback;
      play(0);
    },
    pause() {
      if (state.status !== "playing") return;
      remaining = Math.max(0, deadline - performance.now());
      interrupt();
      emit({ status: "paused" });
    },
    resume() {
      if (state.status === "paused") play(state.index, true);
    },
    stop() {
      dispose();
      emit({ status: "finished", index: lines.length - 1 });
    },
    dispose,
  };
}
