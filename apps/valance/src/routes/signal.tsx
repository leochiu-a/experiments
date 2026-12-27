import { createFileRoute } from "@tanstack/react-router";
import { Signal } from "@/components/signal";

export const Route = createFileRoute("/signal")({
  component: Signal,
  head: () => ({ meta: [{ title: "At the signal — Valance" }] }),
});
