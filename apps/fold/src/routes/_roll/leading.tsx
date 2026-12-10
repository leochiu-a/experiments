import { createFileRoute } from "@tanstack/react-router";
import { rollHead } from "@/lib/roll-head";

export const Route = createFileRoute("/_roll/leading")({ head: rollHead("/leading/") });
