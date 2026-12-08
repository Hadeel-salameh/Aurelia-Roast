"use client";

import { useState } from "react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "homepage-newsletter" }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setState("error");
        setMessage(json.error ?? "Please check that email address.");
        return;
      }
      setState("done");
      setMessage("You're on the list. Look out for the Friday roast note.");
      setEmail("");
    } catch {
      setState("error");
      setMessage("Network hiccup — please try again.");
    }
  };

  return (
    <section className="newsletter" aria-labelledby="newsletter-title">
      <div className="shell newsletter__inner">
        <div className="reveal">
          <span className="eyebrow">The Friday Dispatch</span>
          <h2 id="newsletter-title" style={{ marginTop: 16 }}>
            New lots land on <em>Fridays.</em>
            <br />
            Be first to the cooling tray.
          </h2>
          <p>
            One email a week: what we roasted, what it tastes like, how to brew it,
            and a first look at limited micro-lots before they sell out. No noise,
            no forwarding your address — ever.
          </p>
        </div>

        <div className="reveal" style={{ transitionDelay: "120ms" }}>
          <form className="newsletter__form" onSubmit={submit} noValidate>
            <div className="newsletter__row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (state !== "idle") setState("idle");
                }}
                placeholder="your@email.com"
                aria-label="Email address"
                autoComplete="email"
              />
              <button type="submit" disabled={state === "loading"}>
                {state === "loading" ? "Joining…" : state === "done" ? "Joined" : "Subscribe"}
              </button>
            </div>
            {message && (
              <p
                className={`banner ${state === "done" ? "banner--ok" : ""}`}
                style={{ marginTop: 4 }}
                role="status"
              >
                {message}
              </p>
            )}
            <p className="newsletter__meta">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M12 3l7 3.5v5c0 4.4-3 8.3-7 9.5-4-1.2-7-5.1-7-9.5v-5L12 3Z" strokeLinejoin="round" />
              </svg>
              Stored securely in our Neon database. Unsubscribe in one click.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
