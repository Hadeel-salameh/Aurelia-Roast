import Link from "next/link";

export default function NotFound() {
  return (
    <main className="lookup">
      <div className="lookup__card">
        <span className="eyebrow" style={{ color: "var(--gold)" }}>
          404 · Nothing on the shelf
        </span>
        <h1>That page has been drunk.</h1>
        <p>
          We couldn&apos;t find what you were looking for. The menu, the roastery and
          table reservations are all still one click away.
        </p>
        <Link href="/" className="lookup__back">
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M9 2L3 7l6 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to the house
        </Link>
      </div>
    </main>
  );
}
