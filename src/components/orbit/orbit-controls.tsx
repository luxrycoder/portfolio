import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";

import { cn } from "@/lib/utils";

const BUTTON = "grid size-9 place-items-center rounded-md bg-card/80 text-sm text-muted-foreground hover:text-foreground";

/** Buttons for what otherwise needs a drag, and to stop the movement. */
export function OrbitControls({
  visible,
  disabled,
  paused,
  onTurn,
  onPause,
}: {
  visible: boolean;
  disabled: boolean;
  paused: boolean;
  onTurn: (angle: number) => void;
  onPause: () => void;
}) {
  const pause = paused ? "Play animation" : "Pause animation";

  return (
    <div
      inert={disabled}
      className={cn(
        "absolute bottom-24 left-3 z-20 flex gap-2 transition-opacity md:bottom-4 md:left-auto md:right-14",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <button type="button" className={BUTTON} aria-label="Turn left" title="Turn left" onClick={() => onTurn(-0.5)}>
        <RotateCcw aria-hidden className="size-4" />
      </button>
      <button type="button" className={BUTTON} aria-label="Turn right" title="Turn right" onClick={() => onTurn(0.5)}>
        <RotateCw aria-hidden className="size-4" />
      </button>
      <button type="button" className={BUTTON} aria-label={pause} title={pause} onClick={onPause}>
        {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
      </button>
    </div>
  );
}
