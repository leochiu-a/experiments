import { Word } from "@/components/still";
import { BASE_PATH } from "@/lib/base-path";

// The original has no 404 of its own (its host answers with a generic page), so this one is ours:
// the modular word on the ground colour, and the way back.
export function NotFound() {
  return (
    <main className="not-found">
      <Word />
      <p>
        404 — Not on the syllabus. <a href={`${BASE_PATH}/`}>Back to the lectures</a>
      </p>
    </main>
  );
}
