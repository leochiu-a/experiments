import { BASE_PATH } from "@/lib/base-path";
import { MotionSwitch } from "./MotionSwitch";

const LINKS = [
  ["#range", "Range"],
  ["#ridge", "Ridge Route"],
  ["#trails", "Trails"],
  ["#conditions", "Conditions"],
];

export function Nav() {
  return (
    <header className="nav">
      <a className="nav-mark" href={`${BASE_PATH}/#cover`}>
        Contour
      </a>
      <nav className="nav-links" aria-label="Sections">
        {LINKS.map(([href, label]) => (
          <a key={href} href={`${BASE_PATH}/${href}`}>
            {label}
          </a>
        ))}
      </nav>
      <MotionSwitch />
    </header>
  );
}
