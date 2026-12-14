import { RATE, score, type Cue } from "./score";

export type Channel = "music" | "effects";
export const channelOf = (cue: Cue): Channel => cue === "opening" || cue === "return" ? "music" : "effects";

/** One source per channel. No suspended playback may start after a mute or a tab change. */
export function createPlayer(onFailure: () => void) {
  let context: AudioContext | undefined;
  const sources = new Map<Channel, AudioBufferSourceNode>();

  function stop(channel: Channel) {
    const source = sources.get(channel);
    if (!source) return;
    sources.delete(channel);
    source.stop();
    source.disconnect();
  }

  function silence() {
    stop("music");
    stop("effects");
  }

  function dispose() {
    silence();
    const prior = context;
    context = undefined;
    if (prior) void prior.close().catch(() => {});
  }

  function play(cue: Cue) {
    if (document.hidden) return;
    try {
      context ??= new AudioContext();
      const ctx = context;
      const channel = channelOf(cue);
      stop(channel);
      const source = ctx.createBufferSource();
      const samples = score(cue);
      const buffer = ctx.createBuffer(1, samples.length, RATE);
      buffer.getChannelData(0).set(samples);
      source.buffer = buffer;
      source.connect(ctx.destination);
      sources.set(channel, source);
      source.onended = () => {
        if (sources.get(channel) === source) sources.delete(channel);
        source.disconnect();
      };
      source.start();
      if (ctx.state !== "running") {
        void ctx.resume().catch(() => {
          if (sources.get(channel) === source) {
            dispose();
            onFailure();
          }
        });
      }
    } catch {
      dispose();
      onFailure();
    }
  }

  return { play, stop, silence, dispose };
}
