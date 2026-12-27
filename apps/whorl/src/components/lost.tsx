import { GoButton, Img } from "@/components/ui";
import { usePage } from "@/engine/use-page";

export function Lost() {
  const page = usePage();
  return (
    <main ref={page} className="lost" data-ground="moss">
      <h1 className="huge">
        <span>No wall</span> <em>here</em>
      </h1>
      <p>He went over the edge and there was only air. It took him an hour to come back and say so.</p>
      <GoButton link={{ label: "Back to the garden", to: "/" }} />
      <Img name="off" alt="" className="lost__shell" />
    </main>
  );
}
