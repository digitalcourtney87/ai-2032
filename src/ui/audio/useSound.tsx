import { useEffect, useState } from "react";
import { createPlayer, type Channel } from "./player";

const silent = { music: false, effects: false };

export function useSound(enabled: boolean) {
  const [channels, setChannels] = useState(silent);
  const [failed, setFailed] = useState(false);
  // Creating the controller allocates no audio resources until a player opts in.
  const [player] = useState(() => createPlayer(() => {
    setFailed(true);
    setChannels(silent);
  }));

  useEffect(() => {
    const hide = () => { if (document.hidden) player.silence(); };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", player.silence);
    return () => {
      window.removeEventListener("pagehide", player.silence);
      document.removeEventListener("visibilitychange", hide);
      player.dispose();
    };
  }, [player]);

  function reset() {
    player.dispose();
    setChannels(silent);
    setFailed(false);
  }

  function toggle(channel: Channel) {
    if (!enabled) return;
    const on = !channels[channel];
    setChannels({ ...channels, [channel]: on });
    if (!on) return player.stop(channel);
    player.play(channel === "music" ? "opening" : "paper");
  }

  // Called only on the visible transition into a briefing, never on ADVANCE.
  function enterBriefing(crisis: boolean, final: boolean) {
    if (!enabled) return;
    if (crisis) {
      player.stop("music");
      if (channels.effects) player.play("intercom");
    } else if (final && channels.music) player.play("return");
  }

  const controls = enabled && (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sound">
      {failed ? <p role="status" className="text-xs">Audio unavailable. You can keep playing.</p> :
        (["music", "effects"] as const).map((channel) => (
          <button key={channel} type="button" aria-pressed={channels[channel]}
            aria-label={channel === "music" ? "Music" : "Effects"}
            className="flex min-h-9 cursor-pointer items-center gap-2 border border-muted px-2 text-xs font-semibold aria-pressed:bg-ink aria-pressed:text-paper"
            onClick={() => toggle(channel)}>
            <span>{channel === "music" ? "Music" : "Effects"}</span>
            <span className="font-mono font-normal">{channels[channel] ? "On" : "Off"}</span>
          </button>
        ))}
    </div>
  );

  return {
    controls, enterBriefing, reset,
    sign: () => { if (enabled && channels.effects) player.play("paper"); },
    quiet: () => player.stop("music"),
  };
}
