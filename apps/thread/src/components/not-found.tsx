import { BASE_PATH } from "@/lib/base-path";

// The original has no 404 of its own (its host answers with a generic page), so this one is ours.
export function NotFound() {
  return (
    <main className="not-found">
      <p>
        404 — This thread goes nowhere. <a href={`${BASE_PATH}/`}>Back to the start</a>
      </p>
    </main>
  );
}
