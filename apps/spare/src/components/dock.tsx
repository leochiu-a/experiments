import { useEffect, useRef, useState, type FormEvent } from "react";
import { Arrow, Mark, Star } from "@/components/marks";

const ORIGINAL = "https://why.zero.university/";
export type Open = "menu" | "ask" | "pass" | null;

/** The bar at the bottom: the one thing to do, and the menu. The hour is handed over on the spot; nothing is sent. */
export function Dock({ open, setOpen, home }: { open: Open; setOpen: (o: Open) => void; home: () => void }) {
  const [thing, setThing] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const take = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const was = useRef<Open>(null);

  useEffect(() => {
    if (open === "ask") input.current?.focus();
    // Closed from inside: the focus goes back to what opened it.
    else if (!open && was.current && document.activeElement === document.body)
      (was.current === "menu" ? menu : take).current?.focus();
    was.current = open;
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      (document.activeElement as HTMLElement | null)?.blur();
      setOpen(null);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open, setOpen]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (thing.trim()) setOpen("pass");
    else input.current?.focus();
  };
  const back = () => {
    (document.activeElement as HTMLElement | null)?.blur();
    setOpen(null);
  };

  return (
    <div className="dock-area" data-own={open ? "" : undefined}>
      {open === "menu" && (
        <div className="panel" id="menu">
          <nav aria-label="Spare">
            <button type="button" onClick={() => (setOpen(null), home())}>
              Start again
            </button>
            <a
              href="https://github.com/leochiu-a/experiments/tree/main/apps/spare"
              target="_blank"
              rel="noreferrer"
            >
              How it is made
            </a>
            <a href={ORIGINAL} target="_blank" rel="noreferrer">
              The original
            </a>
          </nav>
          <p>
            A study of the motion of{" "}
            <a href={ORIGINAL} target="_blank" rel="noreferrer">
              Why Zero
            </a>{" "}
            by Sindhur Dutta. There is no bank, no town and no waiting list.
          </p>
        </div>
      )}
      {open === "pass" && <Pass thing={thing.trim()} close={back} />}
      {!open && (
        <p className="pill">
          <span>The hour is open to everyone.</span>
          <button type="button" onClick={() => setOpen("ask")}>
            Start now
          </button>
        </p>
      )}
      <div className="dock" data-open={open === "ask" || undefined}>
        {open === "ask" ? (
          <form onSubmit={submit}>
            <button type="button" className="dock__round" aria-label="Back" onClick={back}>
              <Arrow to="left" />
            </button>
            <div className="dock__field">
              <input
                ref={input}
                value={thing}
                onChange={(e) => setThing(e.target.value)}
                maxLength={44}
                autoComplete="off"
                aria-label="One thing you will skip today"
                placeholder="one thing you will skip"
              />
              <button type="submit" className="dock__take">
                Take it
              </button>
            </div>
          </form>
        ) : (
          <>
            <button type="button" className="dock__mark" aria-label="Spare, from the start" onClick={home}>
              <Mark />
            </button>
            <button ref={take} type="button" className="dock__take" onClick={() => setOpen("ask")}>
              Take the hour
            </button>
            <button
              ref={menu}
              type="button"
              className="dock__round dock__menu"
              aria-label={open === "menu" ? "Close the menu" : "Menu"}
              aria-expanded={open === "menu"}
              aria-controls="menu"
              onClick={() => setOpen(open === "menu" ? null : "menu")}
            >
              <i />
              <i />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** The hour itself: a card that leans towards the pointer. */
function Pass({ thing, close }: { thing: string; close: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    button.current?.focus();
    const lean = (e: PointerEvent) => {
      const s = card.current?.style;
      s?.setProperty("--lean-x", `${(e.clientX / innerWidth - 0.5) * 26}deg`);
      s?.setProperty("--lean-y", `${(0.5 - e.clientY / innerHeight) * 22}deg`);
    };
    addEventListener("pointermove", lean, { passive: true });
    return () => removeEventListener("pointermove", lean);
  }, []);
  return (
    <div className="pass-area">
      <div className="pass" ref={card} role="status">
        <p className="pass__top">
          <span>Spare</span>
          <Star />
        </p>
        <p className="pass__hour">
          <span>O</span>ne Hour
        </p>
        <p className="pass__from">
          taken back from <b>{thing}</b>
        </p>
        <p className="pass__low">60 min · today · not to be moved</p>
      </div>
      <button ref={button} type="button" className="pass-area__close" onClick={close}>
        Keep it
      </button>
    </div>
  );
}
