import { createFileRoute } from "@tanstack/react-router";
import { About } from "@/components/about";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "Who digs — Snout" }] }),
  component: About,
});
