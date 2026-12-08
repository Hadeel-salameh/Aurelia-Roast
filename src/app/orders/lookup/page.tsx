import type { Metadata } from "next";
import OrderLookupForm from "@/components/OrderLookupForm";

export const metadata: Metadata = {
  title: "Track an order",
  description: "Look up an Aurelia Roast order with your confirmation code.",
};

export default function OrderLookupPage() {
  return (
    <main className="lookup">
      <div className="lookup__card">
        <span className="eyebrow" style={{ color: "var(--gold)" }}>
          Order desk
        </span>
        <h1>Track an order.</h1>
        <p>
          Enter the confirmation code from your receipt — it looks like{" "}
          <code style={{ color: "var(--gold-soft)" }}>AR-8F3K-2M9Q</code>. Orders
          are stored in our Neon Postgres ledger and can be retrieved at any time.
        </p>
        <OrderLookupForm />
      </div>
    </main>
  );
}
