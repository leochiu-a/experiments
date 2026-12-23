import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/contact-page";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Find us — Eave" }] }),
  component: ContactPage,
});
