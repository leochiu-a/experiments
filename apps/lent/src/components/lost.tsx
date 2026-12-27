import { useEffect } from "react";
import { href } from "@/lib/base-path";

export function Lost() {
  // The cover belongs to the story, which is not here to lift it.
  useEffect(() => {
    delete document.documentElement.dataset.loading;
  }, []);
  return (
    <main className="lost">
      <p className="kicker">404</p>
      <h1 className="title">Nobody at this door</h1>
      <p className="lead">
        Whatever used to be at this address has been lent. The register may know who has it.
      </p>
      <a className="pill" href={href("/")}>
        Back to Pottle Row
      </a>
    </main>
  );
}
