import { createFileRoute } from "@tanstack/react-router";
import { rollHead } from "@/lib/roll-head";

export const Route = createFileRoute("/_roll/cut-and-paste")({ head: rollHead("/cut-and-paste/") });
