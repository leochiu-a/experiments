import { useEffect, useRef } from "react";
import { Header, Hint, Tag, Wait } from "@/components/chrome";
import { Foot, Model, Product } from "@/components/close";
import { Pinned } from "@/components/pinned";
import { Dirt, Reviews, Social, useArrivals } from "@/components/praise";
import type { Story } from "@/engine/story";
import { motionOn } from "@/lib/motion";

export function Home() {
  const page = useRef<HTMLDivElement>(null);
  const story = useRef<Story>(undefined);
  useArrivals(page);
  useEffect(() => {
    if (!motionOn()) return;
    let gone = false;
    // three.js comes along only for those who see it move.
    void import("@/engine/story").then(({ Story }) => {
      if (!gone) story.current = new Story(page.current!);
    });
    return () => {
      gone = true;
      story.current?.destroy();
      story.current = undefined;
    };
  }, []);
  return (
    <div className="page" ref={page}>
      <canvas className="stage" aria-hidden="true" />
      <canvas className="curve" aria-hidden="true" />
      <Header />
      <Tag />
      <Hint />
      <main>
        <Pinned story={story} />
        <Dirt />
        <Reviews />
        <Social />
        <Product story={story} />
        <Model />
      </main>
      <Foot />
      <Wait />
    </div>
  );
}
