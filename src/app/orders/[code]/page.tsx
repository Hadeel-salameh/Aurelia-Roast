import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";

import { getDb, schema } from "@/db/client";
import { formatMoney, type ProductType } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false, follow: false },
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalised = decodeURIComponent(code).trim().toUpperCase();

  const db = getDb();
  const [order] = await db
    .select()
    .from(schema.orders)
    .where(eq(schema.orders.confirmationCode, normalised))
    .limit(1);

  if (!order) notFound();

  const items = await db
    .select()
    .from(schema.orderItems)
    .where(eq(schema.orderItems.orderId, order.id))
    .orderBy(asc(schema.orderItems.id));

  const created = order.createdAt.toLocaleString("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
  });

  return (
    <main className="lookup">
      <div className="lookup__card">
        <span className="eyebrow" style={{ color: "var(--gold)" }}>
          Order confirmed
        </span>
        <h1>Thank you, {order.customerName.split(" ")[0]}.</h1>
        <p>
          Placed {created}. A receipt is on its way to{" "}
          <strong style={{ color: "var(--cream-2)" }}>{order.customerEmail}</strong>.
          {order.fulfilment === "pickup"
            ? " We'll have it bagged and ready at the collection counter."
            : " Our courier will deliver within 2–4 working days."}
        </p>

        <div className="lookup__result">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <h2 style={{ margin: 0 }}>{order.confirmationCode}</h2>
            <span className="pill">{order.status}</span>
          </div>

          <div className="lookup__items">
            {items.map((item) => (
              <div key={item.id}>
                <span>
                  {item.quantity} × {item.name}
                  {item.variant ? (
                    <em style={{ fontStyle: "normal", opacity: 0.55 }}>
                      {" "}
                      · {item.variant}
                    </em>
                  ) : null}
                  <em style={{ fontStyle: "normal", opacity: 0.4, fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                    {" "}
                    · {item.productType as ProductType}
                  </em>
                </span>
                <b style={{ color: "var(--gold-soft)" }}>
                  {formatMoney(item.lineTotalCents)}
                </b>
              </div>
            ))}
          </div>

          <div className="lookup__items" style={{ borderTopColor: "rgba(217,160,102,0.3)" }}>
            <div>
              <span>Subtotal</span>
              <span>{formatMoney(order.subtotalCents)}</span>
            </div>
            <div>
              <span>{order.fulfilment === "pickup" ? "Collection" : "Courier"}</span>
              <span>
                {order.shippingCents === 0 ? "Free" : formatMoney(order.shippingCents)}
              </span>
            </div>
            <div>
              <span>Service tax</span>
              <span>{formatMoney(order.taxCents)}</span>
            </div>
            <div style={{ fontSize: 15, paddingTop: 6 }}>
              <strong style={{ color: "var(--cream-2)" }}>Total</strong>
              <strong style={{ color: "var(--gold-soft)" }}>
                {formatMoney(order.totalCents)}
              </strong>
            </div>
          </div>

          <div className="lookup__items">
            <div>
              <span>Fulfilment</span>
              <span style={{ textTransform: "capitalize" }}>{order.fulfilment}</span>
            </div>
            {order.fulfilment === "pickup" ? (
              <div>
                <span>Collection house</span>
                <span>{order.locationSlug?.replace(/-/g, " ")}</span>
              </div>
            ) : (
              <div>
                <span>Delivering to</span>
                <span style={{ textAlign: "right" }}>
                  {[order.addressLine1, order.addressLine2, order.city, order.postcode]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>
            )}
            {order.notes && (
              <div>
                <span>Notes</span>
                <span style={{ textAlign: "right", opacity: 0.7 }}>{order.notes}</span>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
          <Link href="/" className="lookup__back">
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M9 2L3 7l6 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back to the house
          </Link>
          <Link href="/orders/lookup" className="lookup__back">
            Track another order
          </Link>
        </div>
      </div>
    </main>
  );
}
