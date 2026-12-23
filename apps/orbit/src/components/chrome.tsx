import { ScriptOnce } from "@tanstack/react-router";
import { BASE_PATH } from "@/lib/base-path";
import { NAME, PLACE, TIME_ZONE, WORK_COUNT } from "@/lib/site";

const DOT =
  "M1.55585 4C0.602961 4 0 3.23015 0 2.00269C0 0.769852 0.602961 0 1.55585 0C2.50875 0 3.11171 0.769852 3.11171 2.00269C3.11171 3.23015 2.50875 4 1.55585 4Z";

export const HOME = `${BASE_PATH}/`;
export const PROFILE = `${BASE_PATH}/profile/`;
export const CONNECT = `${BASE_PATH}/connect/`;

function Dot() {
  return (
    <svg className="pill-dot" viewBox="0 0 3.11171 4" aria-hidden="true">
      <path d={DOT} />
    </svg>
  );
}

export type Page = "work" | "profile" | "connect" | "none";

/** The corner name, linking home. */
export function Name() {
  return (
    <p className="blend h3 corner corner--tl" data-ui>
      <a href={HOME} data-home>
        {NAME}
      </a>
    </p>
  );
}

/** The three pills. The current page's is a stub on the work page, as on the original. */
export function Menu({ page }: { page: Page }) {
  const pill = (to: Page, href: string, label: string, count?: string) => {
    const active = page === to;
    const text = count ? (
      <span className="pill-label">
        <span>{label}</span>
        <sup className="pill-count">{count}</sup>
      </span>
    ) : active ? (
      <span>{label}</span>
    ) : (
      label
    );
    return (
      <a
        className={`pill pill--menu${active ? " is-active" : ""}`}
        href={active && to === "work" ? "#" : href}
        {...(active && to === "work" ? { "data-stub": "" } : {})}
        {...(active ? { "aria-current": "page" as const } : {})}
      >
        {text}
        {(active || count) && <Dot />}
      </a>
    );
  };
  return (
    <nav className="blend menu" aria-label="Primary" data-ui>
      {pill("work", HOME, "Work", WORK_COUNT)}
      {pill("profile", PROFILE, "Profile")}
      {pill("connect", CONNECT, "Connect")}
    </nav>
  );
}

const clockScript = `document.currentScript.previousElementSibling.textContent = ${JSON.stringify(`${PLACE}_`)} + new Intl.DateTimeFormat('en-GB', { timeZone: ${JSON.stringify(TIME_ZONE)}, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(new Date());`;

/** The clock, set before paint by its own script (as on the original), then ticked by the page. */
export function Clock() {
  return (
    <>
      <p className="blend h3 corner corner--bl" data-clock data-ui suppressHydrationWarning>
        {`${PLACE}_00:00:00`}
      </p>
      <ScriptOnce>{clockScript}</ScriptOnce>
    </>
  );
}

export function Year() {
  return (
    <p className="blend h3 corner corner--br" data-ui>
      ©2026
    </p>
  );
}
