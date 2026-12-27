import { Link as RouterLink, useRouter } from "@tanstack/react-router";
import type { ImgHTMLAttributes, MouseEvent, ReactNode } from "react";
import { through } from "@/engine/cover";
import { href } from "@/lib/base-path";
import type { Link, Words } from "@/lib/copy";
import { motionOn } from "@/lib/motion";
import { MARK } from "@/lib/spiral";

export const Spiral = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="-25 -25 50 50" aria-hidden="true">
    <path d={MARK} pathLength={1000} />
  </svg>
);

const frame = () => new Promise(requestAnimationFrame);

/** A link inside the site. To another page it goes through the coil (engine/cover.ts); within a page it glides. */
export function Go({
  link,
  className,
  children,
  onClick,
}: {
  link: Link;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  const router = useRouter();
  const press = (event: MouseEvent) => {
    onClick?.();
    const here = router.state.location.pathname === link.to;
    if (here || !motionOn() || event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
    event.preventDefault();
    void through(async () => {
      await router.navigate({ to: link.to, hash: link.hash });
      await Promise.all(
        [...document.querySelectorAll<HTMLImageElement>("[data-first]")].map((img) =>
          img.decode().catch(() => {}),
        ),
      );
      // The new page measures itself in its first frames; only then is there a place to go to.
      await frame();
      await frame();
      const target = link.hash && document.getElementById(link.hash);
      if (target) target.scrollIntoView({ behavior: "instant" });
      else scrollTo({ top: 0, behavior: "instant" });
      await frame();
    });
  };
  return (
    <RouterLink
      to={link.to}
      hash={link.hash}
      className={className}
      onClick={press}
      activeOptions={{ includeHash: true, exact: true }}
    >
      {children ?? link.label}
    </RouterLink>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 12 12" aria-hidden="true">
    <path d="M1.5 6h9M6.5 2l4 4-4 4" />
  </svg>
);

export const GoButton = ({ link, children }: { link: Link; children?: ReactNode }) => (
  <Go link={link} className="btn">
    <span className="btn__roll" data-text={typeof children === "string" ? children : link.label}>
      <span>{children ?? link.label}</span>
    </span>
    <Arrow />
  </Go>
);

export const Said = ({ words }: { words: Words }) => (
  <>{words.map((part) => (typeof part === "string" ? part : <em key={part.soft}>{part.soft}</em>))}</>
);

/** Two lines: one in the serif, one in the grotesk. */
export const Title = ({
  soft,
  loud,
  first = "soft",
}: {
  soft: string;
  loud: string;
  first?: "soft" | "loud";
}) => {
  const lines = [<em key="soft">{soft}</em>, <span key="loud">{loud}</span>];
  if (first === "loud") lines.reverse();
  return (
    <>
      {lines[0]} {lines[1]}
    </>
  );
};

export const Img = ({ name, alt, ...rest }: { name: string } & ImgHTMLAttributes<HTMLImageElement>) => (
  <img src={href(`/img/${name}.webp`)} alt={alt} loading="lazy" decoding="async" {...rest} />
);

/** A wandering line, as he leaves them. `path` in a box of the given size. */
export const Trail = ({
  path,
  box,
  width = 9,
  className,
  ...rest
}: { path: string; box: string; width?: number; className?: string } & Record<`data-${string}`, string>) => (
  <svg className={`trail ${className ?? ""}`} viewBox={box} aria-hidden="true">
    <path d={path} pathLength={1000} strokeWidth={width} {...rest} />
  </svg>
);
