/** What the controls on the page ask of the engine. With motion off nobody may be listening, so each caller also works alone. */
type Calls = {
  /** Go to a section by its id. */
  go: { id: string };
  /** Stop or free the scroll while something lies over the page. */
  hold: { on: boolean };
  /** The last picture: drawn in pen, or painted. */
  pen: { on: boolean };
  /** The pointer rests on the headphones. */
  hover: { on: boolean };
};

const target = new EventTarget();
export const call = <K extends keyof Calls>(name: K, detail: Calls[K]) =>
  target.dispatchEvent(new CustomEvent(name, { detail, cancelable: true }));
export function hear<K extends keyof Calls>(name: K, run: (detail: Calls[K]) => void, signal: AbortSignal) {
  target.addEventListener(
    name,
    (e) => {
      // Says to the caller that somebody has it in hand.
      e.preventDefault();
      run((e as CustomEvent<Calls[K]>).detail);
    },
    { signal },
  );
}
