import type { MouseEvent, ReactNode } from "react";
import {
  announceProof,
  rootMs,
  saveProof,
  useRootProof,
  type ProofSettings,
} from "@/components/shell/proof-settings";

/** The review panel: a link in it closes it, and reloads a page that is already open. */
export function ProoferPanel({ children }: { children: ReactNode }) {
  const onClick = (event: MouseEvent<HTMLDetailsElement>) => {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (!link) return;
    event.currentTarget.open = false;
    if (link.href === location.href && !link.hash) location.reload();
  };
  return (
    <details className="proofer agate" data-proofer="" onClick={onClick}>
      {children}
    </details>
  );
}

const root = () => document.documentElement;

/** Change a setting on <html>, keep it, and tell everyone. */
function apply(change: () => void, saved: ProofSettings) {
  change();
  saveProof(saved);
  announceProof();
}

// The settings to try, written to <html> as the pre-paint script in layout.tsx does.
export function ProofControls() {
  const edition = useRootProof(() => root().dataset.edition ?? "", "");
  const pitch = useRootProof(
    () => getComputedStyle(root()).getPropertyValue("--dot-pitch").trim() || "6",
    "6",
  );
  const turnStyle = useRootProof(() => root().dataset.turnStyle ?? "", "");
  const turn = useRootProof(() => String(rootMs("--t-turn") || 1300), "1300");
  const lattice = useRootProof(() => root().hasAttribute("data-lattice"), false);

  return (
    <fieldset>
      <legend className="label">To try</legend>
      <label>
        <span>Edition</span>
        <select
          data-proof="edition"
          value={edition}
          onChange={({ target: { value } }) =>
            apply(
              () => {
                if (value) root().dataset.edition = value;
                else delete root().dataset.edition;
              },
              { edition: value },
            )
          }
        >
          <option value="">As the device asks</option>
          <option value="day">Day</option>
          <option value="night">Night</option>
        </select>
      </label>
      <label>
        <span>
          {"Halftone dot size "}
          <output data-proof-out="pitch">{pitch}</output>
          px
        </span>
        <input
          type="range"
          min="3"
          max="10"
          step="1"
          data-proof="pitch"
          value={pitch}
          onChange={({ target: { value } }) =>
            apply(() => root().style.setProperty("--dot-pitch", value), { pitch: Number(value) })
          }
        />
      </label>
      <label>
        <span>Page change</span>
        <select
          data-proof="turnstyle"
          value={turnStyle}
          onChange={({ target: { value } }) =>
            apply(
              () => {
                if (value) root().dataset.turnStyle = value;
                else delete root().dataset.turnStyle;
              },
              { turnStyle: value },
            )
          }
        >
          <option value="">Facing the paper (in use)</option>
          <option value="line">Along the press line (to try)</option>
        </select>
      </label>
      <label>
        <span>
          {"Page change length "}
          <output data-proof-out="turn">{turn}</output>
          ms
        </span>
        <input
          type="range"
          min="600"
          max="2400"
          step="100"
          data-proof="turn"
          value={turn}
          onChange={({ target: { value } }) =>
            apply(() => root().style.setProperty("--t-turn", `${value}ms`), { turn: Number(value) })
          }
        />
      </label>
      <label className="proofer__check">
        <input
          type="checkbox"
          data-proof="lattice"
          checked={lattice}
          onChange={({ target: { checked } }) =>
            apply(() => root().toggleAttribute("data-lattice", checked), { lattice: checked })
          }
        />
        <span>Show the lattice: columns and four-line modules</span>
      </label>
    </fieldset>
  );
}
