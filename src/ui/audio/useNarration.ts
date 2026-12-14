import { useEffect, useState } from "react";
import { createNarration, initialPlayback } from "./narration";

export function useNarration() {
  const [state, setState] = useState(initialPlayback);
  const [player] = useState(() => createNarration(setState));

  useEffect(() => {
    const hide = () => { if (document.hidden) player.pause(); };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", player.pause);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", player.pause);
      player.dispose();
    };
  }, [player]);

  return { player, ...state };
}
