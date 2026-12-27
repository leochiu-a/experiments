import { Figure } from "@/components/figure";
import { GoButton } from "@/components/ui";
import { usePage } from "@/engine/use-page";

export function Lost() {
  const page = usePage();
  return (
    <main ref={page} className="lost">
      <h1>Not on the map</h1>
      <p>We have turned it round twice. There is nothing here but a frog.</p>
      <GoButton link={{ label: "Back to the road", to: "/" }} colour="var(--lime)" />
      <Figure name="lost" label="A frog holds a map upside down and shrugs." />
    </main>
  );
}
