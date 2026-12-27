import { useEffect } from "react";
import { href } from "@/lib/base-path";
import { PLACES, WORLD } from "@/lib/places";
import { type Island, useIsland } from "@/lib/state";
import { Dialog } from "./dialog";

export const onMap = (x: number, z: number) => ({
  left: `${(x / WORLD + 0.5) * 100}%`,
  top: `${(z / WORLD + 0.5) * 100}%`,
});

export function MapPanel({ island }: { island: Island }) {
  const { float } = useIsland();
  const close = () => island.open(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.code === "KeyM" && !e.repeat && island.open(null);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [island]);
  return (
    <Dialog name="map" label="Map" close={close}>
      <h2>Where to?</h2>
      <div className="chart">
        <img src={href("/map.webp")} alt="" width={1000} height={1000} />
        <svg
          className="you"
          style={{ ...onMap(float.x, float.z), rotate: `${180 - (float.heading * 180) / Math.PI}deg` }}
          viewBox="0 0 24 24"
          role="img"
          aria-label="You are here"
        >
          <path d="M12 2 20 21 12 16.500 4 21Z" />
        </svg>
        {PLACES.map((place) => (
          <button
            key={place.id}
            type="button"
            className="pin"
            style={onMap(...place.at)}
            data-side={place.id}
            onClick={() => island.goTo(place.id)}
          >
            <span>{place.name}</span>
          </button>
        ))}
      </div>
    </Dialog>
  );
}
