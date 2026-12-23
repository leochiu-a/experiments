import { useEffect, useRef, useState } from "react";
import type { Viewer } from "@/engine/viewer";
import { href } from "@/lib/base-path";
import type { Drawing } from "@/lib/drawings";
import { drop, keep, useList } from "@/lib/list";
import { model, pieceImage } from "@/lib/media";
import { PAINTS, PIECES, type Piece, paintOf, sizeOf } from "@/lib/pieces";
import { useDialog } from "./chrome";
import { Plan } from "./drawing";
import { Icon, Pair, PieceCard, Tag } from "./ui";

const TURNS: Record<string, number> = { ArrowLeft: -0.35, ArrowRight: 0.35 };

/** The piece itself. Until the model is there, and wherever it cannot be, its picture stands in. */
function Turntable({ piece, hex }: { piece: Piece; hex: string }) {
  const host = useRef<HTMLDivElement>(null);
  const hand = useRef<Viewer>(undefined);
  const [state, setState] = useState<"waiting" | "ready" | "touched" | "none">("waiting");
  const first = useRef(hex);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    void import("@/engine/viewer")
      .then(({ viewer }) => viewer(el, model(piece.slug), first.current, () => setState("touched")))
      .catch(() => undefined)
      .then((made) => {
        if (gone) return made?.destroy();
        hand.current = made;
        setState(made ? "ready" : "none");
      });
    return () => {
      gone = true;
      hand.current?.destroy();
      hand.current = undefined;
    };
  }, [piece.slug]);
  useEffect(() => hand.current?.paint(hex), [hex]);
  const touch = (act: (piece: Viewer) => void) => {
    setState("touched");
    if (hand.current) act(hand.current);
  };
  return (
    <div className="turn" data-state={state}>
      <div
        className="turn__stage"
        ref={host}
        role="group"
        aria-label={`${piece.name}, drag or use the arrow keys to turn it`}
        tabIndex={state === "none" ? -1 : 0}
        onKeyDown={(event) => {
          const by = TURNS[event.key];
          if (by) touch((it) => it.turn(by));
        }}
      >
        {state === "none" ? (
          <img src={pieceImage(piece.slug, true)} alt={piece.name} width={1300} height={1300} />
        ) : null}
      </div>
      <span className="turn__badge" aria-hidden="true">
        <Icon of="turn" />
      </span>
      <div className="turn__zoom">
        <button type="button" aria-label="Closer" onClick={() => touch((it) => it.zoom(0.18))}>
          <Icon of="plus" />
        </button>
        <button type="button" aria-label="Further away" onClick={() => touch((it) => it.zoom(-0.18))}>
          <Icon of="minus" />
        </button>
      </div>
    </div>
  );
}

function Paints({ paint, choose }: { paint: string; choose: (id: string) => void }) {
  const own = paint.startsWith("#");
  return (
    <fieldset className="paints">
      <legend className="visually-hidden">Paint</legend>
      {PAINTS.map(({ id, name, hex }) => (
        <label key={id}>
          <input type="radio" name="paint" checked={paint === id} onChange={() => choose(id)} />
          <i style={{ background: hex }} />
          <span>{name}</span>
        </label>
      ))}
      <label className="paints__own">
        <input
          type="color"
          value={own ? paint : "#b04a8e"}
          aria-label="A colour of your own"
          onChange={(event) => choose(event.target.value)}
        />
        <i style={own ? { background: paint } : undefined} data-on={own ? "" : undefined} />
        <span>Your own</span>
      </label>
    </fieldset>
  );
}

const BASES = ["Set down", "Pegged"];

const SHAPES = ["one", "tall", "one", "one", "one", "wide"] as const;

/** Six others, the same collection first, with a tall one in the tall place and a wide one in the wide. */
function beside(piece: Piece) {
  const others = PIECES.filter((p) => p.slug !== piece.slug);
  const rank = (p: Piece) => (p.collection === piece.collection ? 0 : p.kind === piece.kind ? 1 : 2);
  others.sort((a, b) => rank(a) - rank(b));
  return SHAPES.map((shape) => {
    const fit = others.findIndex((p) => p.card === shape);
    return others.splice(Math.max(0, fit), 1)[0];
  });
}

export function PiecePage({ piece, drawing }: { piece: Piece; drawing: Drawing }) {
  const [paint, setPaint] = useState<string>(piece.paint);
  const [base, setBase] = useState(0);
  const [size, setSize] = useState(0);
  const kept = useList().some((k) => k.slug === piece.slug);
  const dialog = useDialog();
  const measured = sizeOf(piece.slug);
  const hex =
    PAINTS.find((p) => p.id === paint)?.hex ?? (paint.startsWith("#") ? paint : paintOf("soot").hex);
  const toggle = () => (kept ? drop(piece.slug) : keep({ slug: piece.slug, paint }));

  const near = beside(piece);

  return (
    <>
      <section className="piece" data-tone="dark">
        <div className="piece__left">
          <a className="back" href={href("/products/")}>
            <Icon of="left" /> Products
          </a>
          <Turntable piece={piece} hex={hex} />
        </div>
        <div className="piece__right">
          <Tag of={piece.collection} />
          <h1 className="t2" data-opening="">
            {piece.name}
          </h1>
          <div className="piece__what">
            <span className="small">What is it</span>
            <p className="t7" data-reveal="text" data-delay=".15">
              {piece.what}
            </p>
          </div>
          <Pair dark icon={<Icon of="keep" />} onClick={dialog.open}>
            Make it yours
          </Pair>
          <Plan of={drawing} size={measured} name={piece.name} />
          <a className="small piece__down" href="#specs">
            Specs <Icon of="down" />
          </a>
          <dl className="specs" id="specs">
            <div>
              <dt>Dimensions</dt>
              <dd>{measured.join(" × ")} mm</dd>
            </div>
            <div>
              <dt>Paint</dt>
              <dd>
                <Paints paint={paint} choose={setPaint} />
              </dd>
            </div>
            <div>
              <dt>Materials</dt>
              <dd>{piece.made}</dd>
            </div>
            <div>
              <dt>Good to know</dt>
              <dd>
                <ul>
                  {piece.good.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>
                UM-{piece.collection.slice(0, 2).toUpperCase()}-{String(measured[0]).padStart(3, "0")}
              </dd>
            </div>
          </dl>
        </div>
      </section>
      <section className="near" data-tone="dark">
        <i className="rule" data-reveal="rule" />
        <h2 className="t9">Often put beside it</h2>
        <div className="near__grid">
          {near.map((p, i) => (
            <PieceCard key={p.slug} piece={p} shape={SHAPES[i]} />
          ))}
        </div>
      </section>
      <dialog className="drawer" ref={dialog.ref} {...dialog.on} aria-labelledby="yours">
        <div className="drawer__in">
          <div className="drawer__top">
            <h2 className="t5" id="yours">
              Your piece
            </h2>
            <button className="x" type="button" aria-label="Close" onClick={dialog.close}>
              <Icon of="close" />
            </button>
          </div>
          <h3 className="t9">How it stands</h3>
          <div className="picks">
            {BASES.map((name, i) => (
              <button key={name} type="button" aria-pressed={base === i} onClick={() => setBase(i)}>
                {name}
              </button>
            ))}
          </div>
          {piece.fits ? (
            <>
              <h3 className="t9">Size</h3>
              <div className="picks">
                {piece.fits.map((name, i) => (
                  <button key={name} type="button" aria-pressed={size === i} onClick={() => setSize(i)}>
                    {name}
                  </button>
                ))}
              </div>
            </>
          ) : null}
          <h3 className="t9">Go with a colour</h3>
          <Paints paint={paint} choose={setPaint} />
          <div className="drawer__do">
            <button className="solid" type="button" aria-pressed={kept} onClick={toggle}>
              <Icon of={kept ? "check" : "keep"} />
              {kept ? "On your list" : "Add to your list"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
