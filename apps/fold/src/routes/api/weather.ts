import { createFileRoute } from "@tanstack/react-router";
import { getWeather } from "@/components/front/forecast";

export const Route = createFileRoute("/api/weather")({
  server: { handlers: { GET: ({ request }) => getWeather(request) } },
});
