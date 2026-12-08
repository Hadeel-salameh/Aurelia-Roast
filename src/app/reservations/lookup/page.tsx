import type { Metadata } from "next";
import ReservationLookupForm from "@/components/ReservationLookupForm";

export const metadata: Metadata = {
  title: "Find a reservation",
  description: "Look up an Aurelia Roast table reservation with your code.",
};

export default function ReservationLookupPage() {
  return (
    <main className="lookup">
      <div className="lookup__card">
        <span className="eyebrow" style={{ color: "var(--gold)" }}>
          Host desk
        </span>
        <h1>Find a reservation.</h1>
        <p>
          Enter your booking code — it looks like{" "}
          <code style={{ color: "var(--gold-soft)" }}>RSV-8F3K2M</code>. You can also
          cancel a booking from here.
        </p>
        <ReservationLookupForm />
      </div>
    </main>
  );
}
