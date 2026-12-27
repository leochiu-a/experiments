import { useArrival } from "@/engine/use-tour";
import { Go } from "./chrome";
import { Arrow } from "./home";

export function Lost() {
  useArrival(0);
  return (
    <main className="lost" data-page-lost="" data-ink="dark">
      <h1>Off the edge of the plate</h1>
      <p className="lead">There is only tablecloth here. Follow the smell of butter back.</p>
      <Go to="/" className="go">
        <span>To the mash</span>
        <Arrow />
      </Go>
    </main>
  );
}
