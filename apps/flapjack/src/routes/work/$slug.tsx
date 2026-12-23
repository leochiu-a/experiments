import { createFileRoute, notFound } from "@tanstack/react-router";
import { CasePage } from "@/components/pages";
import { projectOf } from "@/lib/projects";

export const Route = createFileRoute("/work/$slug")({
  loader: ({ params }) => {
    if (!projectOf(params.slug)) throw notFound();
  },
  head: ({ params }) => ({
    meta: [{ title: `${projectOf(params.slug)?.name ?? "No board here"} — Flapjack` }],
  }),
  component: function Case() {
    const { slug } = Route.useParams();
    return <CasePage key={slug} project={projectOf(slug)!} />;
  },
});
