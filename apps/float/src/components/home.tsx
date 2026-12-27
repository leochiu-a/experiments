import { useMotion } from "@/lib/motion";
import { IslandView } from "./island";
import { Paper } from "./paper";

/** The island where it can be drawn and is wanted, the paper round everywhere else. The server sends the paper. */
export function Home() {
  const motion = useMotion();
  return (
    <>
      <IslandView on={motion === true} />
      <Paper />
    </>
  );
}
