import { createContext } from "react";
import type { AdviserId } from "../../engine";
import faces from "../art/advisers.jpg";

export const Illustrated = createContext(false);

const positions: Record<AdviserId, string> = {
  shah: "left-0 top-0", harcourt: "right-0 top-0", chen: "left-0 bottom-0", okafor: "right-0 bottom-0",
};

// Each quadrant is a portrait. Adjacent text identifies speakers.
export function Portrait({ id, size = "size-12" }: { id: AdviserId; size?: string }) {
  return (
    <span aria-hidden="true" className={`relative inline-block shrink-0 overflow-hidden bg-paper align-middle ${size}`}>
      <img src={faces} alt="" className={`portrait-sheet absolute max-w-none ${positions[id]}`} />
      <span className="absolute inset-0 border border-black/20" />
    </span>
  );
}
