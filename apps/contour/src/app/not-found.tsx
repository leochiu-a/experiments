import Link from "next/link";

export default function NotFound() {
  return (
    <main className="lost">
      <section className="section lost-body">
        <p className="lost-code">404 · off the map</p>
        <h1>This sheet was never surveyed.</h1>
        <p>
          The page you asked for lies outside the Varden Range. Head back to the <Link href="/">trailhead</Link>.
        </p>
      </section>
    </main>
  );
}
