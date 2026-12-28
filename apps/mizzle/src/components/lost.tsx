import { useEffect } from "react";
import { href } from "@/lib/base-path";
import { Arrow } from "./glyphs";

export function Lost() {
  // Nothing to wind up here.
  useEffect(() => void delete document.documentElement.dataset.loading, []);
  return (
    <main className="lost">
      <h1>Fog.</h1>
      <p>There may be a page here. We put the machine on and now nobody can see it.</p>
      <a className="button button--loud" href={href("/")}>
        <span>Feel your way back</span>
        <Arrow />
      </a>
    </main>
  );
}
