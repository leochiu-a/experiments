import { usePage } from "@/engine/use-page";
import { Go, Mark } from "./ui";

export function Lost() {
  const page = usePage();
  return (
    <main ref={page} className="lost">
      <Mark />
      <h1 className="title">End of the track</h1>
      <p className="intro">
        Somebody meant to lay more of it and was called for supper. There is no stop at this address.
      </p>
      <Go link={{ label: "Back to the yard", to: "/" }} className="btn btn--lamp" />
    </main>
  );
}
