// Short, locally synthesised cues. Playback takes no game state or random draws.
export type Cue = "opening" | "return" | "intercom" | "paper";
export const RATE = 24000;
const tau = Math.PI * 2;
const pitch = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function note(out: Float32Array, at: number, hz: number, length: number, level: number, bowed: boolean) {
  const offset = Math.round(at * RATE);
  for (let i = 0; i < length * RATE && offset + i < out.length; i++) {
    const t = i / RATE;
    const phase = tau * hz * t;
    const tail = Math.min(1, (length - t) / (bowed ? 1.2 : 0.24));
    const attack = 1 - Math.exp(-t * (bowed ? 3.1 : 165));
    const wave = bowed
      ? Math.sin(phase + 0.09 * Math.sin(t * 30))
        + 0.44 * Math.sin(phase * 1.004) + 0.25 * Math.sin(phase * 2.002) + 0.1 * Math.sin(phase * 3)
      : Math.exp(-1.6 * t) * (Math.sin(phase) + 0.32 * Math.sin(phase * 1.002)
        + Math.exp(-3 * t) * (0.31 * Math.sin(phase * 2.001) + 0.17 * Math.sin(phase * 3.005)));
    out[offset + i]! += level * attack * tail * wave;
  }
}

function paper() {
  const out = new Float32Array(Math.round(RATE * 0.32));
  let bits = 37;
  let smooth = 0;
  let low = 0;
  for (let i = 0; i < out.length; i++) {
    // Two strokes of filtered noise and a soft contact with the desk.
    bits = (Math.imul(bits, 1664525) + 1013904223) >>> 0;
    smooth += 0.58 * (bits / 2147483648 - 1 - smooth);
    low += 0.1 * (smooth - low);
    const t = i / RATE;
    const brush = Math.exp(-(((t - 0.075) / 0.034) ** 2)) + 0.7 * Math.exp(-(((t - 0.19) / 0.045) ** 2));
    out[i] = 0.13 * (smooth - low) * brush + 0.05 * Math.sin(tau * 115 * t) * Math.exp(-Math.abs(t - 0.2) * 92);
  }
  return out;
}

export function score(cue: Cue): Float32Array {
  if (cue === "paper") return paper();
  if (cue === "intercom") {
    const out = new Float32Array(Math.round(RATE * 0.65));
    note(out, 0, 659.25, 0.29, 0.069, false);
    note(out, 0.18, 493.88, 0.47, 0.065, false);
    return out;
  }
  const out = new Float32Array(RATE * 7);
  const reprise = cue === "return";
  // D, A, E, F. Swap the plucked and sustained voices on the return.
  for (const [at, key] of [[0, 62], [0.82, 69], [1.76, 64], [3.15, 65]] as const) {
    note(out, at, pitch(key), reprise ? 2.55 : 3.55, reprise ? 0.066 : 0.135, reprise);
    note(out, at + 0.135, pitch(key), 2.3, 0.022, false);
  }
  note(out, 0, pitch(38), 6.65, 0.068, !reprise);
  note(out, 0.65, pitch(45), 5.7, 0.044, !reprise);
  note(out, 3.15, pitch(50), 3.85, 0.061, !reprise);
  return out;
}
