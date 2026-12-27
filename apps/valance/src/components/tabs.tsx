import type { KeyboardEvent } from "react";

export function Tabs({
  id,
  label,
  names,
  now,
  pick,
}: {
  id: string;
  label: string;
  names: string[];
  now: number;
  pick: (i: number) => void;
}) {
  const key = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (now + step + names.length) % names.length;
    pick(next);
    (event.currentTarget.children[next] as HTMLElement).focus();
  };
  return (
    <div className="tabs" role="tablist" aria-label={label} onKeyDown={key}>
      {names.map((name, i) => (
        <button
          key={name}
          type="button"
          role="tab"
          id={`${id}-${i}`}
          aria-controls={`${id}-panel`}
          aria-selected={now === i}
          tabIndex={now === i ? 0 : -1}
          onClick={() => pick(i)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
