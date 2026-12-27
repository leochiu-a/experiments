import { useEffect, useRef } from "react";
import { useMotion } from "@/lib/motion";
import { Candle } from "./candle";
import { Flowers } from "./flowers";
import { Fruit } from "./fruit";
import { Glass } from "./glass";
import { Header } from "./header";
import { IndexCard, Lines } from "./index-card";
import { Wall } from "./parts";
import { Skull } from "./skull";
import { Watch } from "./watch";

export function Edition() {
  const root = useRef<HTMLDivElement>(null);
  const motion = useMotion();

  // The engine is a chunk of its own: with motion off only the small part that places the index is fetched.
  useEffect(() => {
    if (motion === null || !root.current) return;
    const host = root.current;
    let stop: (() => void) | undefined;
    let gone = false;
    import("@/engine/main").then(({ start }) => {
      if (!gone) stop = start(host, motion);
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [motion]);

  return (
    <div className="edition" ref={root}>
      <a className="skip" href="#candle">
        Skip to the first chapter
      </a>
      <div className="easel" data-easel="" aria-hidden="true" />
      <Lines />
      <Header />
      <IndexCard />
      <main data-content="">
        <section
          className="opening"
          id="top"
          data-opening=""
          tabIndex={-1}
          aria-label="The Still Life Edition"
        >
          <Wall id="opening" />
        </section>
        <Candle />
        <Fruit />
        <Glass />
        <Watch />
        <Flowers />
        <Skull />
      </main>
    </div>
  );
}
