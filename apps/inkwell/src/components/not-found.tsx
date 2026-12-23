import { BASE_PATH } from "@/lib/base-path";

export function NotFound() {
  return (
    <main className="not-found">
      <h1 className="h2">
        <span>Page left</span> <span>blank</span>
      </h1>
      <p>
        404. Nobody has drawn this one. <a href={`${BASE_PATH}/`}>Back to the start</a>
      </p>
    </main>
  );
}
