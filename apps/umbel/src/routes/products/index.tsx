import { createFileRoute } from "@tanstack/react-router";
import { Catalogue } from "@/components/catalogue";
import { Page } from "@/components/chrome";

export const Route = createFileRoute("/products/")({
  head: () => ({ meta: [{ title: "Products — Umbel" }] }),
  component: () => (
    <Page name="products">
      <Catalogue />
    </Page>
  ),
});
