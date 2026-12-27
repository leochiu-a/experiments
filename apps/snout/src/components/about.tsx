import { useEffect, useRef } from "react";
import { Go } from "./go";
import { useScene } from "./use-scene";

const CREW = [
  {
    who: "dot",
    name: "Dot",
    does: "Digs",
    text: "She read one book, once, and it was about stars. Her eyes are not up to much, so she navigates by touch, optimism and asking the same question twice.",
  },
  {
    who: "morris",
    name: "Morris",
    does: "Is measured",
    text: "Retired tape measure. He came along to say that it would not work and has stayed to be right about it. The hat is for formal tunnels.",
  },
  {
    who: "klopp",
    name: "Mrs Klopp",
    does: "Collects",
    text: "She keeps the only toll gate between the roots and the lawn. Nobody asked her to. She accepts buttons, but she looks at both sides first.",
  },
] as const;

function Portrait({ who }: { who: (typeof CREW)[number]["who"] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(async () => {
    if (import.meta.env.SSR) return;
    return (await import("@/engine/portrait")).startPortrait(canvas.current!, who);
  }, [who]);
  return <canvas ref={canvas} className="card__picture" aria-hidden="true" />;
}

export function About() {
  const heap = useRef<HTMLCanvasElement>(null);
  const cards = useRef<HTMLUListElement>(null);
  useScene(async () => {
    if (import.meta.env.SSR) return;
    const [{ startHeap }, { arrive }] = await Promise.all([
      import("@/engine/heap"),
      import("@/engine/passage"),
    ]);
    const halt = startHeap(heap.current!);
    const left = arrive({});
    return () => {
      halt();
      left();
    };
  });
  useEffect(() => {
    const sight = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => isIntersecting && target.setAttribute("data-in", "")),
      { threshold: 0.2 },
    );
    for (const card of cards.current!.children) sight.observe(card);
    return () => sight.disconnect();
  }, []);
  return (
    <main className="about">
      <section className="about__top">
        <h1>
          One mole, <br />
          one direction, <br />
          the other one
        </h1>
        <canvas ref={heap} className="about__heap" aria-hidden="true" />
      </section>
      <section className="about__crew">
        <h2>Who digs</h2>
        <ul ref={cards}>
          {CREW.map(({ who, name, does, text }) => (
            <li key={who} className="card" data-who={who}>
              <div>
                <Portrait who={who} />
                <h3>{name}</h3>
                <p className="card__does">{does}</p>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="about__end">
        <h2>There is no pencil in this comic</h2>
        <p>
          Every panel is a short program that draws itself eight times a second: lines, soil, moon and worm.
          There is not one picture file on these pages.
        </p>
        <Go to="/chapters/" className="button">
          Pick a box
        </Go>
      </section>
    </main>
  );
}
