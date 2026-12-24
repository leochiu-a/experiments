import { createFileRoute } from "@tanstack/react-router";
import { Beach } from "@/components/beach";

export const Route = createFileRoute("/")({ component: Beach });
