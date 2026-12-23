import { useEffect, useRef, type CSSProperties } from "react";
import { InkBox } from "@/components/ink-box";
import type { Caption as Words } from "@/engine/content";

/** A line of narration: the box is drawn open from its left edge, then the words are set in it. */
export function Caption({ words, seed }: { words: Words; seed: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const watch = new IntersectionObserver(([e]) => el.toggleAttribute("data-seen", e.isIntersecting), {
      rootMargin: "0px 0px -12% 0px",
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const { x, y, w, mx, my, text } = words;
  return (
    <p
      ref={ref}
      className="caption"
      style={{ "--x": x, "--y": y, "--w": w, "--mx": mx, "--my": my } as CSSProperties}
    >
      <InkBox seed={seed}>
        <span className="caption__text">
          {text.split(" ").map((word, i) => (
            <span key={i} className="caption__word" style={{ "--i": i } as CSSProperties}>
              {word}{" "}
            </span>
          ))}
        </span>
      </InkBox>
    </p>
  );
}
