import { createFileRoute } from "@tanstack/react-router";
import { PeakPage } from "@/components/peak";
import { PEAKS } from "@/lib/copy";

const peak = PEAKS[1];

export const Route = createFileRoute("/greens")({
  head: () => ({ meta: [{ title: `${peak.title} — Dollop` }] }),
  component: () => <PeakPage peak={peak} />,
});
