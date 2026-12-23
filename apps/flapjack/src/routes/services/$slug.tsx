import { createFileRoute, notFound } from "@tanstack/react-router";
import { ServicePage } from "@/components/pages";
import { serviceOf } from "@/lib/services";

export const Route = createFileRoute("/services/$slug")({
  loader: ({ params }) => {
    if (!serviceOf(params.slug)) throw notFound();
  },
  head: ({ params }) => ({
    meta: [{ title: `${serviceOf(params.slug)?.name ?? "No board here"} — Flapjack` }],
  }),
  component: function Service() {
    const { slug } = Route.useParams();
    return <ServicePage key={slug} service={serviceOf(slug)!} />;
  },
});
