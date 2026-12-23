import { createFileRoute, notFound } from "@tanstack/react-router";
import { Page } from "@/components/chrome";
import { NotePage } from "@/components/note";
import { NOTES } from "@/lib/notes";

export const Route = createFileRoute("/journal/$slug")({
  loader: ({ params }) => {
    const note = NOTES.find(({ slug }) => slug === params.slug);
    if (!note) throw notFound();
    return { note };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.note.title ?? "Not found"} — Umbel` }] }),
  component: Story,
});

function Story() {
  const { note } = Route.useLoaderData();
  return (
    <Page key={note.slug} name={note.slug}>
      <NotePage note={note} />
    </Page>
  );
}
