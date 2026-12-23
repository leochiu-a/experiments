import type { ReactNode } from "react";
import { announceProof, nightEdition, saveProof, useRootProof } from "@/components/shell/proof-settings";
import { motionOn } from "@/lib/proof";

function SlugIcon({ children }: { children: ReactNode }) {
  return (
    <svg className="slug__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

const DAY_ICON = (
  <SlugIcon>
    <circle cx="8" cy="8" r="2.9" />
    <path d="M8 1.25v1.6M8 13.15v1.6M1.25 8h1.6M13.15 8h1.6M3.23 3.23l1.13 1.13M11.64 11.64l1.13 1.13M3.23 12.77l1.13-1.13M11.64 4.36l1.13-1.13" />
  </SlugIcon>
);

const NIGHT_ICON = (
  <SlugIcon>
    <path d="M13.6 9.7A5.9 5.9 0 0 1 6.3 2.4a5.9 5.9 0 1 0 7.3 7.3Z" />
  </SlugIcon>
);

export const PRESS_ICON = (
  <SlugIcon>
    <rect x="1.25" y="1.75" width="13.5" height="3.5" rx="1.75" />
    <path d="M3.5 5.25v9h9v-9M6 8.75h4M6 11.25h4" />
  </SlugIcon>
);

const MOTION_ICON = (
  <SlugIcon>
    <path d="M1.25 5h5.5M3.25 8h3.5M1.25 11h5.5" />
    <circle cx="11.5" cy="8" r="3" />
  </SlugIcon>
);

/** Motion on or off: html[data-motion]. */
export function MotionSwitch({ className }: { className?: string }) {
  const on = useRootProof(motionOn, true);
  const toggle = () => {
    const motion = motionOn() ? "off" : "on";
    document.documentElement.dataset.motion = motion;
    saveProof({ motion });
    announceProof();
  };
  return (
    <button type="button" className={className} data-switch="motion" aria-pressed={on} onClick={toggle}>
      {MOTION_ICON}
      <span className="slug__label">
        {"Motion "}
        <b>{on ? "on" : "off"}</b>
      </span>
    </button>
  );
}

/** The day or the night edition: html[data-edition]. */
export function EditionSwitch() {
  const night = useRootProof(nightEdition, false);
  const name = night ? "Night" : "Day";
  const toggle = () => {
    const edition = nightEdition() ? "day" : "night";
    document.documentElement.dataset.edition = edition;
    saveProof({ edition });
    announceProof();
  };
  return (
    <button
      type="button"
      data-switch="edition"
      aria-pressed={night}
      aria-label={`${name} edition`}
      onClick={toggle}
    >
      {night ? NIGHT_ICON : DAY_ICON}
      <span className="slug__label">
        <b>{name}</b>
        <span className="slug__more">{" edition"}</span>
      </span>
    </button>
  );
}
