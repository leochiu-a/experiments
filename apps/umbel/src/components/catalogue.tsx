import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { pieceImage } from "@/lib/media";
import { COLLECTIONS, type CollectionId, KINDS, type Kind, PIECES } from "@/lib/pieces";
import { useDialog } from "./chrome";
import { Glyph, Icon, PieceCard } from "./ui";

const columns = (n: number) => ({ "--n": n }) as CSSProperties;

type Choice = CollectionId | `kind-${Kind}`;

/** "signs" is a collection and a kind, so a kind is written with its prefix. */
const fromHash = (hash: string): Choice[] => {
  const name = hash.slice(1);
  if (COLLECTIONS.some((c) => c.id === name)) return [name as CollectionId];
  if (KINDS.some((k) => k.id === name)) return [`kind-${name as Kind}`];
  return [];
};

/** A picture for each collection: three of its pieces standing together. */
const GROUPS: Record<CollectionId, string[]> = {
  border: ["moth-lamp", "bee-shelter", "bud-planter"],
  compost: ["beetle-hotel", "leaf-bin", "woodlouse-stile"],
  pond: ["newt-jetty", "frog-chair", "lifebuoy-post"],
  lawn: ["cricket-stand", "longlegs-bench", "dew-fountain"],
  signs: ["map-board", "finger-post", "dusk-clock"],
};

function Tiles({ chosen, toggle }: { chosen: Choice[]; toggle: (c: Choice) => void }) {
  const tile = (choice: Choice, name: string, content: ReactNode, of?: CollectionId) => (
    <button
      key={choice}
      type="button"
      className="tile"
      data-of={of}
      aria-pressed={chosen.includes(choice)}
      onClick={() => toggle(choice)}
    >
      <span className="tile__shot">{content}</span>
      <span className="tile__name">
        {of ? <Glyph of={of} /> : null}
        {name}
      </span>
      <i className="tile__check" aria-hidden="true">
        <Icon of="check" />
      </i>
    </button>
  );
  const picture = (slug: string) => <img key={slug} src={pieceImage(slug)} alt="" width={640} height={640} />;
  return (
    <div className="tiles">
      <fieldset style={columns(5)}>
        <legend>
          <b>Filter</b> by collection
        </legend>
        {COLLECTIONS.map(({ id, name }) => tile(id, name, GROUPS[id].map(picture), id))}
      </fieldset>
      <fieldset style={columns(4)}>
        <legend>
          <b>Filter</b> by kind
        </legend>
        {KINDS.map(({ id, name, shown }) => tile(`kind-${id}`, name, picture(shown)))}
      </fieldset>
    </div>
  );
}

export function Catalogue() {
  const [chosen, setChosen] = useState<Choice[]>([]);
  const [floating, setFloating] = useState(false);
  const dialog = useDialog();
  const tiles = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => setChosen(fromHash(location.hash));
    read();
    addEventListener("hashchange", read);
    // The router writes the address without a hashchange.
    const link = (event: Event) => {
      const to = (event.target as Element).closest<HTMLAnchorElement>("a[href*='/products/#']");
      if (to) setChosen(fromHash(to.hash));
    };
    document.addEventListener("click", link);
    const watch = new IntersectionObserver(
      () => {
        const above = (tiles.current?.getBoundingClientRect().bottom ?? 0) < 60;
        const more = (grid.current?.getBoundingClientRect().bottom ?? 0) > innerHeight * 0.6;
        setFloating(above && more);
      },
      { threshold: Array.from({ length: 41 }, (_, i) => i / 40) },
    );
    if (tiles.current) watch.observe(tiles.current);
    if (grid.current) watch.observe(grid.current);
    return () => {
      removeEventListener("hashchange", read);
      document.removeEventListener("click", link);
      watch.disconnect();
    };
  }, []);

  const toggle = (choice: Choice) =>
    setChosen((now) => (now.includes(choice) ? now.filter((c) => c !== choice) : [...now, choice]));
  const collections = chosen.filter((c) => !c.startsWith("kind-"));
  const kinds = chosen.filter((c) => c.startsWith("kind-"));
  const shown = PIECES.filter(
    (p) =>
      (!collections.length || collections.includes(p.collection)) &&
      (!kinds.length || kinds.includes(`kind-${p.kind}`)),
  );

  // Cards rise as they reach the window, again after each change of the filter.
  const key = shown.map((p) => p.slug).join();
  useEffect(() => {
    if (!key) return;
    const watch = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const card = e.target as HTMLElement;
            card.style.setProperty("--late", `${i * 60}ms`);
            card.dataset.seen = "";
            watch.unobserve(card);
          });
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    for (const card of grid.current?.querySelectorAll("[data-card]") ?? []) watch.observe(card);
    return () => watch.disconnect();
  }, [key]);

  return (
    <section className="cat" data-tone="dark">
      <h1 className="t4" data-opening="">
        Everything we make, at the size we make it.
      </h1>
      <div className="cat__tiles" ref={tiles}>
        <Tiles chosen={chosen} toggle={toggle} />
      </div>
      <div className="cat__count">
        <p className="small" aria-live="polite">
          Showing {shown.length} of {PIECES.length} pieces <Icon of="down" />
        </p>
        {chosen.length ? (
          <button className="chip" type="button" onClick={() => setChosen([])}>
            Show all
          </button>
        ) : null}
      </div>
      <div className="grid" ref={grid} key={key}>
        {shown.map((piece) => (
          <PieceCard key={piece.slug} piece={piece} shape={shown.length < 5 ? "one" : piece.card} />
        ))}
        {shown.length ? null : <p className="t6 grid__none">Nobody has asked for one of those yet.</p>}
      </div>
      <button
        className="float"
        type="button"
        data-on={floating ? "" : undefined}
        tabIndex={floating ? 0 : -1}
        onClick={dialog.open}
      >
        <Icon of="filter" /> Filter
      </button>
      <dialog className="sheet" ref={dialog.ref} {...dialog.on} aria-label="Filter the pieces">
        <div className="sheet__in">
          <Tiles chosen={chosen} toggle={toggle} />
          <button className="float float--in" type="button" onClick={dialog.close}>
            Show {shown.length} {shown.length === 1 ? "piece" : "pieces"}
          </button>
        </div>
      </dialog>
    </section>
  );
}
