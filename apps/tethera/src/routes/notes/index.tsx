import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/chrome";
import { NotesPage } from "@/components/notes";

export const Route = createFileRoute("/notes/")({
  head: () => ({ meta: [{ title: "The keeper's notes — Tethera" }] }),
  component: () => (
    <Page name="notes">
      <NotesPage />
    </Page>
  ),
});
