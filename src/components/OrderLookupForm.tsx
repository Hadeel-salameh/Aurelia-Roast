"use client";

import { useState } from "react";
import Link from "next/link";
import { formatMoney, type OrderDTO } from "@/lib/types";

export default function OrderLookupForm() {
  const [code, setCode] = useState("");
  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(code.trim())}`);
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error ?? "We couldn't find that order.");
        return;
      }
      setOrder(json.data as OrderDTO);
    } catch {
      setError("Network hiccup — please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form className="lookup__form" onSubmit={submit}>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="AR-XXXX-XXXX"
          aria-label="Confirmation code"
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Looking…" : "Find order"}
        </button>
      </form>

      {error && <div className="banner">{error}</div>}

      {order && (
        <div className="lookup__result">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <h2 style={{ margin: 0 }}>{order.confirmationCode}</h2>
            <span className="pill">{order.status}</span>
          </div>
          <p style={{ margin: 0 }}>
            {order.customerName} ·{" "}
            {new Date(order.createdAt).toLocaleDateString("en-GB", {
              dateStyle: "long",
            })}
          </p>
          <div className="lookup__items">
            {order.items.map((i, idx) => (
              <div key={`${i.productSlug}-${idx}`}>
                <span>
                  {i.quantity} × {i.name}
                  {i.variant ? ` · ${i.variant}` : ""}
                </span>
                <b style={{ color: "var(--gold-soft)" }}>{formatMoney(i.lineTotalCents)}</b>
              </div>
            ))}
            <div style={{ fontSize: 14, paddingTop: 6 }}>
              <strong style={{ color: "var(--cream-2)" }}>Total</strong>
              <strong style={{ color: "var(--gold-soft)" }}>
                {formatMoney(order.totalCents)}
              </strong>
            </div>
          </div>
          <Link href={`/orders/${order.confirmationCode}`} className="lookup__back">
            Open full receipt →
          </Link>
        </div>
      )}

      <Link href="/" className="lookup__back">
        <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M9 2L3 7l6 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back to the house
      </Link>
    </>
  );
}
