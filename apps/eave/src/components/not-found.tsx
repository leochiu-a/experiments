import { useEffect } from "react";
import { raiseCurtain } from "@/engine/curtain";
import { href } from "@/lib/base-path";

export function NotFound() {
  // The curtain is down before any page is known, so this one has to raise it too.
  useEffect(() => void raiseCurtain(null), []);
  return (
    <main className="lost sky">
      <p className="h1">404</p>
      <h1 className="a2">wrong roof</h1>
      <p className="l1">There is no nest under this address.</p>
      <a className="button l1" href={href("/")}>
        Back to the house
      </a>
    </main>
  );
}
