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
        <span aria-hidden>↺</span>
      </button>
      <button type="button" className={BUTTON} aria-label="Turn right" title="Turn right" onClick={() => onTurn(0.5)}>
        <span aria-hidden>↻</span>
      </button>
      <button type="button" className={BUTTON} aria-label={pause} title={pause} onClick={onPause}>
        <span aria-hidden>{paused ? "▶" : "❚❚"}</span>
      </button>
    </div>
  );
}
