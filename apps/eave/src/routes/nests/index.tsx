import { createFileRoute } from "@tanstack/react-router";
import { NestsPage } from "@/components/nests-page";

export const Route = createFileRoute("/nests/")({
  head: () => ({ meta: [{ title: "Pick a nest — Eave" }] }),
  component: NestsPage,
});
