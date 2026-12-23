import { BASE_PATH } from "@/lib/base-path";

export function NotFound() {
  return (
    <main className="not-found">
      <h1>
        <span>N</span>othing here
      </h1>
      <p>
        404. Usually that is the point. <a href={`${BASE_PATH}/`}>Back to the hour</a>
      </p>
    </main>
  );
}
