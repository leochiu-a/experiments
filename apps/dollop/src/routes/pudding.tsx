import { createFileRoute } from "@tanstack/react-router";
import { PeakPage } from "@/components/peak";
import { PEAKS } from "@/lib/copy";

const peak = PEAKS[2];

export const Route = createFileRoute("/pudding")({
  head: () => ({ meta: [{ title: `${peak.title} — Dollop` }] }),
  component: () => <PeakPage peak={peak} />,
});
