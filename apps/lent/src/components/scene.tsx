import { href } from "@/lib/base-path";

export const img = (name: string) => href(`/img/${name}.webp`);
const wide = (name: string) => ({
  src: img(name),
  srcSet: `${img(`${name}-small`)} 1000w, ${img(name)} 2000w`,
});
export const Painting = ({ name, alt }: { name: string; alt: string }) => (
  <img
    className="painting"
    data-painting=""
    {...wide(name)}
    sizes="(max-width: 999px) 84vh, 100vw"
    width="2000"
    height={name === "pot" ? 2400 : 2200}
    alt={alt}
    decoding="async"
  />
);

/** A stretch of the page: its stage stands still while the reader scrolls so many windows. */
export function Scene({
  name,
  windows,
  ground = "white",
  id,
  children,
}: {
  name: string;
  windows: number;
  ground?: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`scene ${name}`}
      id={id}
      data-scene={name}
      data-ground={ground}
      style={{ "--windows": windows } as React.CSSProperties}
    >
      <div className="stage">{children}</div>
    </section>
  );
}
