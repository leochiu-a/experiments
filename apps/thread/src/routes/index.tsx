import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { Scene } from "@/components/scene";
import { Still } from "@/components/still";
import { motionOn } from "@/lib/motion";

export const Route = createFileRoute("/")({ component: OneThread });

// The original's body (<Scene>): the canvas, the scroll track, the overlay and the gate. The engine
// (engine/main.js) drives all of it once motion is on; with motion off, <Still> shows the page.
function OneThread() {
  useEffect(() => {
    if (motionOn()) import("@/engine/main.js");
  }, []);
  return (
    <>
      <Scene />
      <Still />
    </>
  );
}
