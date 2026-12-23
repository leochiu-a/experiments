import { createFileRoute } from "@tanstack/react-router";
import { WorkPage } from "@/components/pages";

export const Route = createFileRoute("/work/")({
  head: () => ({ meta: [{ title: "All boards — Flapjack" }] }),
  component: WorkPage,
});
