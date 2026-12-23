import { createFileRoute, notFound } from "@tanstack/react-router";
import { Page } from "@/components/chrome";
import { NotePage } from "@/components/notes";
import { NOTES } from "@/lib/notes";

export const Route = createFileRoute("/notes/$slug")({
  loader: ({ params }) => {
    const note = NOTES.find(({ slug }) => slug === params.slug);
    if (!note) throw notFound();
    return { note };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.note.title ?? "Not found"} — Tethera` }] }),
  component: Story,
});

function Story() {
  const { note } = Route.useLoaderData();
  // A new page, not the old one with other words in it: the engine starts from its data attributes.
  return (
    <Page key={note.slug} name={note.slug}>
      <NotePage note={note} />
    </Page>
  );
}
