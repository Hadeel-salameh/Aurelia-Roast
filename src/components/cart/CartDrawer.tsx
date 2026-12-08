"use client";

import { useMemo, useState } from "react";
import { useCart } from "./CartProvider";
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  formatMoney,
  type LocationDTO,
  type OrderDTO,
  TAX_RATE,
} from "@/lib/types";

type Step = "cart" | "details" | "done";

type Props = { locations: LocationDTO[] };

const emptyDetails = {
  customerName: "",
  customerEmail: "",
  customerPhone: "",
  locationSlug: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  postcode: "",
  notes: "",
};

export default function CartDrawer({ locations }: Props) {
  const {
    lines,
    isOpen,
    closeCart,
    totals,
    increment,
    decrement,
    remove,
    clear,
    fulfilment,
    setFulfilment,
    lastAdded,
  } = useCart();

  const [step, setStep] = useState<Step>("cart");
  const [details, setDetails] = useState(emptyDetails);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<OrderDTO | null>(null);

  const defaultLocation = useMemo(
    () => details.locationSlug || locations[0]?.slug || "",
    [details.locationSlug, locations],
  );

  const set = (key: keyof typeof emptyDetails, value: string) => {
    setDetails((d) => ({ ...d, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };

  const submit = async () => {
    setSubmitting(true);
    setFormError(null);
    setErrors({});
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: details.customerName,
          customerEmail: details.customerEmail,
          customerPhone: details.customerPhone,
          fulfilment,
          locationSlug:
            fulfilment === "pickup" ? defaultLocation : details.locationSlug || null,
          addressLine1: details.addressLine1 || null,
          addressLine2: details.addressLine2 || null,
          city: details.city || null,
          postcode: details.postcode || null,
          notes: details.notes || null,
          items: lines.map((l) => ({
            productType: l.productType,
            slug: l.slug,
            variant: l.variant,
            quantity: l.quantity,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFormError(json.error ?? "We couldn't place that order. Please retry.");
        if (json.fields) setErrors(json.fields);
        return;
      }
      setOrder(json.data as OrderDTO);
      setStep("done");
      clear();
    } catch {
      setFormError("Network hiccup — check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetAll = () => {
    setStep("cart");
    setOrder(null);
    setFormError(null);
    setErrors({});
  };

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_CENTS - totals.subtotalCents,
  );

  return (
    <>
      <div
        className={`cart-scrim ${isOpen ? "is-open" : ""}`}
        onClick={() => {
          closeCart();
          if (step === "done") resetAll();
        }}
        aria-hidden="true"
      />

      <aside
        className={`cart ${isOpen ? "is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        aria-hidden={!isOpen}
      >
        <header className="cart__head">
          <div>
            <h2>
              {step === "cart" && "Your Selection"}
              {step === "details" && "Checkout"}
              {step === "done" && "Order Confirmed"}
            </h2>
            <span>
              {step === "cart" &&
                `${totals.itemsCount} item${totals.itemsCount === 1 ? "" : "s"} · ${
                  lines.length
                } line${lines.length === 1 ? "" : "s"}`}
              {step === "details" && "One last step"}
              {step === "done" && "Saved to the roastery ledger"}
            </span>
          </div>
          <button
            type="button"
            className="cart__close"
            onClick={() => {
              closeCart();
              if (step === "done") resetAll();
            }}
            aria-label="Close cart"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M1 1l12 12M13 1L1 13" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <div className="cart__body">
          {/* ------------------------------------------------------- empty -- */}
          {step === "cart" && lines.length === 0 && (
            <div className="cart__empty">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1">
                <path d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z" strokeLinejoin="round" />
                <path d="M9 7a3 3 0 0 1 6 0" strokeLinecap="round" />
              </svg>
              <h3>Nothing steeped yet</h3>
              <p>
                Add a signature drink, a pastry or a bag of single-origin beans and
                it will appear here.
              </p>
              <button type="button" className="btn btn--ghost btn--sm" onClick={closeCart}>
                <span>Browse the menu</span>
              </button>
            </div>
          )}

          {/* -------------------------------------------------------- lines -- */}
          {step === "cart" &&
            lines.map((line) => (
              <article className="cart__line" key={line.key}>
                <div className="cart__thumb" style={{ color: line.accent }}>
                  {line.productType === "bean" ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <ellipse cx="12" cy="12" rx="6.4" ry="8.6" transform="rotate(-18 12 12)" />
                      <path d="M12 4.2c-2 4 2 7.6 0 15.6" transform="rotate(-18 12 12)" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z" strokeLinejoin="round" />
                      <path d="M16 9.5h1.8a2.7 2.7 0 0 1 0 5.4H16" strokeLinejoin="round" />
                      <path d="M7 4.5c-.8-1 .8-1.6 0-2.5M10.5 4.5c-.8-1 .8-1.6 0-2.5" strokeLinecap="round" />
                    </svg>
                  )}
                </div>
                <div className="cart__info">
                  <strong>{line.name}</strong>
                  {line.variantLabel && (
                    <span className="cart__variant">{line.variantLabel}</span>
                  )}
                  {line.meta && <span className="cart__meta">{line.meta}</span>}
                  <span className="cart__price">
                    {formatMoney(line.unitPriceCents * line.quantity)}
                    {line.quantity > 1 && (
                      <em
                        style={{
                          fontStyle: "normal",
                          opacity: 0.5,
                          fontSize: 11,
                          marginLeft: 7,
                        }}
                      >
                        {formatMoney(line.unitPriceCents)} ea
                      </em>
                    )}
                  </span>
                </div>
                <div className="cart__controls">
                  <div className="qty">
                    <button
                      type="button"
                      onClick={() => decrement(line.key)}
                      aria-label={`Decrease ${line.name}`}
                    >
                      −
                    </button>
                    <span>{line.quantity}</span>
                    <button
                      type="button"
                      onClick={() => increment(line.key)}
                      aria-label={`Increase ${line.name}`}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="cart__remove"
                    onClick={() => remove(line.key)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}

          {/* ------------------------------------------------------ details -- */}
          {step === "details" && (
            <div className="checkout">
              <button type="button" className="checkout__back" onClick={() => setStep("cart")}>
                <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M9 2L3 7l6 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Back to selection
              </button>

              <div className="checkout__segment" role="tablist" aria-label="Fulfilment">
                <button
                  type="button"
                  role="tab"
                  aria-selected={fulfilment === "pickup"}
                  className={fulfilment === "pickup" ? "is-active" : ""}
                  onClick={() => setFulfilment("pickup")}
                >
                  Collect in house
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={fulfilment === "delivery"}
                  className={fulfilment === "delivery" ? "is-active" : ""}
                  onClick={() => setFulfilment("delivery")}
                >
                  Courier delivery
                </button>
              </div>

              <span className="checkout__section">Guest details</span>
              <div className="checkout__row">
                <label className="field span-2">
                  <span>Full name</span>
                  <input
                    value={details.customerName}
                    onChange={(e) => set("customerName", e.target.value)}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.customerName)}
                    placeholder="Amelia Hart"
                  />
                  {errors.customerName && <small className="err">{errors.customerName}</small>}
                </label>
                <label className="field">
                  <span>Email</span>
                  <input
                    type="email"
                    value={details.customerEmail}
                    onChange={(e) => set("customerEmail", e.target.value)}
                    autoComplete="email"
                    aria-invalid={Boolean(errors.customerEmail)}
                    placeholder="amelia@studio.com"
                  />
                  {errors.customerEmail && <small className="err">{errors.customerEmail}</small>}
                </label>
                <label className="field">
                  <span>Phone</span>
                  <input
                    type="tel"
                    value={details.customerPhone}
                    onChange={(e) => set("customerPhone", e.target.value)}
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.customerPhone)}
                    placeholder="+44 7700 900123"
                  />
                  {errors.customerPhone && <small className="err">{errors.customerPhone}</small>}
                </label>
              </div>

              <span className="checkout__section">
                {fulfilment === "pickup" ? "Collection house" : "Delivery address"}
              </span>

              {fulfilment === "pickup" ? (
                <label className="field">
                  <span>Which house?</span>
                  <select
                    value={defaultLocation}
                    onChange={(e) => set("locationSlug", e.target.value)}
                    aria-invalid={Boolean(errors.locationSlug)}
                  >
                    {locations.map((l) => (
                      <option key={l.slug} value={l.slug}>
                        {l.name} — {l.district}, {l.city}
                      </option>
                    ))}
                  </select>
                  {errors.locationSlug && <small className="err">{errors.locationSlug}</small>}
                </label>
              ) : (
                <div className="checkout__row">
                  <label className="field span-2">
                    <span>Street address</span>
                    <input
                      value={details.addressLine1}
                      onChange={(e) => set("addressLine1", e.target.value)}
                      autoComplete="address-line1"
                      aria-invalid={Boolean(errors.addressLine1)}
                      placeholder="24 Redchurch Street"
                    />
                    {errors.addressLine1 && <small className="err">{errors.addressLine1}</small>}
                  </label>
                  <label className="field span-2">
                    <span>Apartment, floor (optional)</span>
                    <input
                      value={details.addressLine2}
                      onChange={(e) => set("addressLine2", e.target.value)}
                      autoComplete="address-line2"
                      placeholder="Flat 3"
                    />
                  </label>
                  <label className="field">
                    <span>City</span>
                    <input
                      value={details.city}
                      onChange={(e) => set("city", e.target.value)}
                      autoComplete="address-level2"
                      aria-invalid={Boolean(errors.city)}
                      placeholder="London"
                    />
                    {errors.city && <small className="err">{errors.city}</small>}
                  </label>
                  <label className="field">
                    <span>Postcode</span>
                    <input
                      value={details.postcode}
                      onChange={(e) => set("postcode", e.target.value)}
                      autoComplete="postal-code"
                      aria-invalid={Boolean(errors.postcode)}
                      placeholder="E2 7DJ"
                    />
                    {errors.postcode && <small className="err">{errors.postcode}</small>}
                  </label>
                </div>
              )}

              <label className="field">
                <span>Notes for the barista (optional)</span>
                <textarea
                  value={details.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  placeholder="Oat milk, extra hot, leave at reception…"
                />
              </label>

              {formError && <div className="banner">{formError}</div>}

              <div className="totals">
                <div>
                  <span>Subtotal</span>
                  <span>{formatMoney(totals.subtotalCents)}</span>
                </div>
                <div>
                  <span>{fulfilment === "pickup" ? "Collection" : "Courier"}</span>
                  <span>
                    {totals.shippingCents === 0 ? (
                      <em>Free</em>
                    ) : (
                      formatMoney(totals.shippingCents)
                    )}
                  </span>
                </div>
                <div>
                  <span>Service tax ({Math.round(TAX_RATE * 100)}%)</span>
                  <span>{formatMoney(totals.taxCents)}</span>
                </div>
                <div className="is-total">
                  <span>Total</span>
                  <span>{formatMoney(totals.totalCents)}</span>
                </div>
              </div>

              <button
                type="button"
                className="btn cart__cta"
                onClick={submit}
                disabled={submitting}
              >
                <span>{submitting ? "Placing order…" : "Place order"}</span>
              </button>
              <p className="cart__note">
                Demo checkout — no card is charged. Your order is written to Neon Postgres.
              </p>
            </div>
          )}

          {/* --------------------------------------------------------- done -- */}
          {step === "done" && order && (
            <div className="checkout__done">
              <div className="checkout__tick">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 12.5l5 5L20 6.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h3 style={{ fontSize: 28, fontWeight: 300 }}>
                Thank you, {order.customerName.split(" ")[0]}.
              </h3>
              <p style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.7 }}>
                Your order is confirmed and roasting notes are on their way to{" "}
                <strong>{order.customerEmail}</strong>. Keep this code to collect or track it.
              </p>
              <div className="checkout__code">{order.confirmationCode}</div>
              <div className="checkout__receipt">
                {order.items.map((item, i) => (
                  <div key={`${item.productSlug}-${i}`}>
                    <span>
                      {item.quantity} × {item.name}
                      {item.variant ? ` · ${item.variant}` : ""}
                    </span>
                    <b>{formatMoney(item.lineTotalCents)}</b>
                  </div>
                ))}
                <div>
                  <span>Total paid</span>
                  <b>{formatMoney(order.totalCents)}</b>
                </div>
                <div>
                  <span>Fulfilment</span>
                  <b style={{ textTransform: "capitalize" }}>{order.fulfilment}</b>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <a
                  href={`/orders/${order.confirmationCode}`}
                  className="btn btn--ghost btn--sm"
                  onClick={closeCart}
                >
                  <span>View order</span>
                </a>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => {
                    resetAll();
                    closeCart();
                  }}
                >
                  <span>Continue browsing</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ----------------------------------------------------------- foot -- */}
        {step === "cart" && lines.length > 0 && (
          <footer className="cart__foot">
            <div className="totals">
              <div>
                <span>Subtotal</span>
                <span>{formatMoney(totals.subtotalCents)}</span>
              </div>
              <div>
                <span>{fulfilment === "pickup" ? "Collection" : "Courier"}</span>
                <span>
                  {totals.shippingCents === 0 ? <em>Free</em> : formatMoney(totals.shippingCents)}
                </span>
              </div>
              <div>
                <span>Service tax ({Math.round(TAX_RATE * 100)}%)</span>
                <span>{formatMoney(totals.taxCents)}</span>
              </div>
              <div className="is-total">
                <span>Total</span>
                <span>{formatMoney(totals.totalCents)}</span>
              </div>
            </div>
            {fulfilment === "delivery" && remainingForFreeShipping > 0 && (
              <p className="cart__note" style={{ marginBottom: 10 }}>
                Add {formatMoney(remainingForFreeShipping)} more for complimentary courier.
              </p>
            )}
            <button type="button" className="btn cart__cta" onClick={() => setStep("details")}>
              <span>Proceed to checkout</span>
            </button>
            <p className="cart__note">Secure checkout · Order saved to Neon Postgres</p>
          </footer>
        )}
      </aside>

      <div className={`cart__toast ${lastAdded ? "is-in" : ""}`} role="status" aria-live="polite">
        {lastAdded ? `${lastAdded} added` : ""}
      </div>
    </>
  );
}
