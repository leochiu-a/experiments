import { useEffect, useRef, useState, type RefObject } from "react";
import { PLACES, type PlaceId } from "@/engine/content";
import type { Engine } from "@/engine/main";

/** What stands on the map: a pin per place with its card, a stick to steer with and a pad of buttons. */
export function TownMap({
  engine,
  pins,
}: {
  engine: RefObject<Engine | null>;
  pins: RefObject<HTMLDivElement | null>;
}) {
  const [place, setPlace] = useState<PlaceId | null>(null);
  const card = PLACES.find((p) => p.id === place);
  return (
    <div className="map" role="group" aria-label="The town">
      <div className="map__pins" ref={pins}>
        {PLACES.map((p) => (
          <button
            key={p.id}
            type="button"
            className="pin"
            data-pin={p.id}
            aria-label={p.name}
            aria-expanded={place === p.id}
            onClick={() => {
              setPlace(place === p.id ? null : p.id);
              if (place !== p.id) engine.current?.visit(p.id);
            }}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && engine.current?.visit(p.id)}
          >
            <i />
            <span aria-hidden="true">{p.name}</span>
          </button>
        ))}
      </div>
      <div className="card" data-on={card ? "" : undefined} aria-live="polite">
        {card && (
          <>
            <p className="card__open">{card.open}</p>
            <h2>{card.name}</h2>
            <p>{card.line}</p>
          </>
        )}
      </div>
      <Stick engine={engine} />
      <div className="pad">
        <button type="button" aria-label="Closer" onClick={() => engine.current?.zoom(0.8)}>
          +
        </button>
        <button type="button" aria-label="West" onClick={() => engine.current?.pan(-0.18, 0)}>
          ◀
        </button>
        <button type="button" aria-label="East" onClick={() => engine.current?.pan(0.18, 0)}>
          ▶
        </button>
        <button type="button" aria-label="Farther" onClick={() => engine.current?.zoom(1.25)}>
          −
        </button>
      </div>
    </div>
  );
}

/** Pull it any way and the map goes there. The arrow keys do the same, so it is left out for keyboards. */
function Stick({ engine }: { engine: RefObject<Engine | null> }) {
  const knob = useRef<HTMLElement>(null);
  const pull = useRef<[number, number] | null>(null);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const run = (now: number) => {
      raf = requestAnimationFrame(run);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (pull.current) engine.current?.pan(pull.current[0] * dt * 0.9, -pull.current[1] * dt * 0.9);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [engine]);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b = e.currentTarget.getBoundingClientRect();
    const [x, y] = [(e.clientX - b.x) / b.width - 0.5, (e.clientY - b.y) / b.height - 0.5];
    const k = Math.min(1, 0.32 / Math.hypot(x, y));
    pull.current = [x * k * 3, y * k * 3];
    knob.current!.style.translate = `${x * k * b.width}px ${y * k * b.height}px`;
  };
  const drop = () => {
    pull.current = null;
    knob.current!.style.translate = "";
  };
  return (
    <div
      className="stick"
      aria-hidden="true"
      onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), move(e))}
      onPointerMove={move}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <i ref={knob} />
    </div>
  );
}
