import { call } from "@/engine/bus";

/** Goes to a section: through the painting when the engine runs, straight there when it does not. */
export function go(id: string) {
  const taken = !call("go", { id });
  if (!taken) document.getElementById(id)?.scrollIntoView();
  const place = document.getElementById(id);
  place?.focus({ preventScroll: true });
}
