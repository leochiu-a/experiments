import { createFileRoute, notFound } from "@tanstack/react-router";
import { NestPage } from "@/components/nest-page";
import { NotFound } from "@/components/not-found";
import { NESTS } from "@/lib/nests";

export const Route = createFileRoute("/nests/$no")({
  loader: ({ params }) => {
    const nest = NESTS.find(({ no }) => `${no}` === params.no);
    if (!nest) throw notFound();
    return nest;
  },
  head: ({ params }) => ({ meta: [{ title: `Nest ${params.no} — Eave` }] }),
  component: Nest,
  notFoundComponent: NotFound,
});

function Nest() {
  const nest = Route.useLoaderData();
  return <NestPage nest={nest} key={nest.no} />;
}
