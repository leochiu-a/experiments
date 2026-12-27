import { createFileRoute } from "@tanstack/react-router";
import { Carrying } from "@/components/carrying";

export const Route = createFileRoute("/carrying")({
  head: () => ({ meta: [{ title: "How we carry — Lug" }] }),
  component: Carrying,
});
