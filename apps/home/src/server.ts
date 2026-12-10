import handler from "@tanstack/react-start/server-entry";
import { zoneFor } from "./zones";

// The site's front door. Each experiment is a separate Worker, built and deployed on its own,
// served under its own path (its Vite `base`). Requests for those paths go to that Worker over a
// service binding, unchanged; everything else is this app.
const worker: ExportedHandler<Env> = {
  fetch(request, env) {
    const zone = zoneFor(new URL(request.url).pathname);
    if (zone) return env[zone].fetch(request);
    return handler.fetch(request);
  },
};

export default worker;
