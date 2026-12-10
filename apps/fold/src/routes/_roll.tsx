import { createFileRoute, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { Paper } from "@/components/paper";
import { routeOf } from "@/lib/base-path";
import { ROLL } from "@/lib/pages";

// Every page of the paper is the same roll. This layout renders it once for all of them, so moving
// along the roll (which pushes the page's URL itself) never remounts it; the child routes only
// give each URL its title.
export const Route = createFileRoute("/_roll")({ component: Roll });

function Roll() {
  const pathname = useLocation({ select: (location) => location.pathname });
  // The page the reader opened the paper at; after that the roll keeps its own place.
  const [at] = useState(() => ROLL.find((page) => page.path === routeOf(pathname))?.path ?? "/");
  return <Paper at={at} />;
}
