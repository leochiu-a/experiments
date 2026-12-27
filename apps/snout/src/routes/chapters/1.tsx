import { createFileRoute } from "@tanstack/react-router";
import { Reader } from "@/components/reader";

export const Route = createFileRoute("/chapters/1")({
  head: () => ({ meta: [{ title: "1. Wrong Way Up — Snout" }] }),
  component: Reader,
});
