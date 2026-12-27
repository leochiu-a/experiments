import { createFileRoute } from "@tanstack/react-router";
import { Shelf } from "@/components/shelf";

export const Route = createFileRoute("/chapters/")({
  head: () => ({ meta: [{ title: "Five matchboxes — Snout" }] }),
  component: Shelf,
});
