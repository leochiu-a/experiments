import { createFileRoute, notFound } from "@tanstack/react-router";
import { Page } from "@/components/chrome";
import { PiecePage } from "@/components/piece";
import { drawingOf } from "@/lib/drawings";
import { pieceOf } from "@/lib/pieces";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params }) => {
    const piece = pieceOf(params.slug);
    if (!piece) throw notFound();
    return { piece, drawing: await drawingOf(piece.slug) };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.piece.name ?? "Not found"} — Umbel` }] }),
  component: One,
});

function One() {
  const { piece, drawing } = Route.useLoaderData();
  // A new page, not the old one with other words in it: the engine starts from its data attributes.
  return (
    <Page key={piece.slug} name={piece.slug}>
      <PiecePage piece={piece} drawing={drawing} />
    </Page>
  );
}
