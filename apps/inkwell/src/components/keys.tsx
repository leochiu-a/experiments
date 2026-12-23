import type { RefObject } from "react";
import { InkBox } from "@/components/ink-box";
import { HOLDS, INK_LIST, KEY_STOPS, type SectionName } from "@/engine/content";
import type { Engine, Zone } from "@/engine/main";

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/**
 * What the pointer can do in a scene, as buttons: unseen until focused, then at the foot of the
 * window. A press starts the hold and the next one ends it, so no key has to be kept down.
 */
export function Keys({
  scene,
  engine,
  held,
  hold,
  ink,
}: {
  scene: SectionName;
  engine: RefObject<Engine | null>;
  held: Zone;
  hold: (zone: Zone) => void;
  ink: number;
}) {
  const stop = KEY_STOPS[scene];
  if (!stop) return null;
  const show = () => engine.current?.show(scene, stop);

  if (scene === "choice")
    return (
      <div role="group" aria-label="Choose an ink">
        {INK_LIST.map(({ name, no }, i) => (
          <button
            key={no}
            type="button"
            className="key"
            aria-pressed={ink === i}
            onFocus={() => {
              show();
              engine.current?.aim(i);
            }}
            onBlur={() => engine.current?.aim(-1)}
            onClick={() => engine.current?.pick(i)}
          >
            <InkBox seed={60 + i}>{name.join(" ")}</InkBox>
          </button>
        ))}
      </div>
    );

  const { zone, label } = HOLDS[scene]!;
  const on = held === zone;
  return (
    <button
      type="button"
      className="key"
      aria-pressed={on}
      onFocus={show}
      onBlur={() => hold(null)}
      onClick={() => hold(on ? null : zone)}
      onKeyDown={(e) => {
        const way = on && zone === "move" && ARROWS[e.key];
        if (way) engine.current?.nudge(...way);
        // A key kept down would click again and again.
        if (way || (e.repeat && e.key === "Enter")) e.preventDefault();
      }}
    >
      <InkBox seed={57}>{label}</InkBox>
    </button>
  );
}
