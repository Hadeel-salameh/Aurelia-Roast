"use client";

import { useEffect, useMemo, useState } from "react";
import type { LocationDTO, ReservationDTO } from "@/lib/types";

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function maxISO() {
  const d = new Date();
  d.setDate(d.getDate() + 120);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

const FALLBACK_TIMES = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
];

export default function LocationsSection({ locations }: { locations: LocationDTO[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = locations[activeIdx];

  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [zone, setZone] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [availability, setAvailability] = useState<Record<string, number>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState<ReservationDTO | null>(null);

  /* sensible defaults, set on the client to avoid hydration drift */
  useEffect(() => {
    setDate(todayISO());
  }, []);

  useEffect(() => {
    if (!active) return;
    setZone(active.seatingZones[0] ?? "");
  }, [active]);

  /* live availability for the chosen date + house + seating zone */
  useEffect(() => {
    if (!date || !active) return;
    let cancelled = false;
    const controller = new AbortController();
    const qs = new URLSearchParams({ date, location: active.slug });
    if (zone) qs.set("zone", zone);
    fetch(`/api/reservations?${qs.toString()}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((json) => {
        if (cancelled || !json?.ok) return;
        const map: Record<string, number> = {};
        for (const s of json.data.serviceTimes as { time: string; remaining: number }[]) {
          map[s.time] = s.remaining;
        }
        setAvailability(map);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [date, active, zone]);

  const times = useMemo(() => {
    if (!Object.keys(availability).length) return FALLBACK_TIMES;
    return Object.keys(availability);
  }, [availability]);

  /**
   * Bring the reservation card into view after a successful booking.
   *
   * Same rule as the navbar: centre it when it fits, otherwise align its top
   * under the sticky navbar — `block: "center"` on a card taller than the
   * viewport would scroll its header off-screen.
   */
  const revealReserve = (card: HTMLElement) => {
    card.classList.add("is-in");
    const rect = card.getBoundingClientRect();
    const navOffset = window.innerWidth <= 980 ? 84 : 96;
    const centered = rect.height < window.innerHeight - 120;
    const y = centered
      ? window.scrollY + rect.top - Math.max(0, (window.innerHeight - rect.height) / 2)
      : window.scrollY + rect.top - navOffset;
    // two frames: the confirmation card replaces the form, so the layout settles first
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() =>
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" }),
      ),
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    // Validate before we spend a round-trip — mirrors the server schema.
    const local: Record<string, string> = {};
    if (!date) local.reservationDate = "Choose a date";
    if (!time) local.reservationTime = "Choose a service time";
    if (!zone) local.seatingZone = "Choose a seating zone";
    if (name.trim().length < 2) local.guestName = "Please share your name";
    if (phone.replace(/\D/g, "").length < 6) local.guestPhone = "Enter a reachable phone number";
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) local.guestEmail = "Enter a valid email";
    if (Object.keys(local).length) {
      setErrors(local);
      setFormError("Please complete the highlighted fields.");
      return;
    }

    setSubmitting(true);
    setFormError(null);
    setErrors({});
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationSlug: active.slug,
          reservationDate: date,
          reservationTime: time,
          guests,
          seatingZone: zone,
          guestName: name,
          guestPhone: phone,
          guestEmail: email || undefined,
          notes: notes || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        const message =
          res.status === 429
            ? "Too many attempts just now — please wait a minute and try again."
            : (json.error ?? "We couldn't secure that table. Please try again.");
        setFormError(message);
        if (json.fields) setErrors(json.fields);
        return;
      }
      setBooked(json.data as ReservationDTO);
      // The form is replaced by the confirmation card, which shrinks the page —
      // bring it back into view so the code is visible immediately, not off-screen.
      window.requestAnimationFrame(() => {
        const card = document.getElementById("reserve");
        if (card) revealReserve(card);
      });
    } catch {
      setFormError("Network hiccup — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetBooking = () => {
    setBooked(null);
    setTime("");
    setName("");
    setPhone("");
    setEmail("");
    setNotes("");
    setGuests(2);
  };

  if (!active) return null;

  return (
    <section id="locations" className="section locations">
      <div className="shell">
        <div className="section-head">
          <div className="section-head__copy reveal">
            <span className="eyebrow">Flagship Houses</span>
            <h2 className="display">
              Three rooms. One <em>standard.</em>
            </h2>
            <p className="lede">
              Reserve a table at any house. Bookings open 120 days ahead and are
              held for fifteen minutes past your time — then we release the seat
              to the queue.
            </p>
          </div>
          <div className="section-head__aside reveal">
            <div className="rule" style={{ width: 120 }} />
            <p>Parties above twelve, or private hire? Call the house directly.</p>
          </div>
        </div>

        <div className="locations__grid">
          {/* ---------------------------------------------------- houses -- */}
          <div className="houses">
            {locations.map((loc, i) => (
              <button
                key={loc.slug}
                type="button"
                className={`house ${i === activeIdx ? "is-active" : ""} reveal`}
                style={{
                  ["--house-accent" as string]: loc.accent,
                  transitionDelay: `${i * 70}ms`,
                }}
                onClick={() => setActiveIdx(i)}
                aria-pressed={i === activeIdx}
              >
                <div className="house__top">
                  <div>
                    <span className="house__city">
                      {loc.district} · {loc.city}
                    </span>
                    <span className="house__name">{loc.name}</span>
                  </div>
                  <span className="house__pin" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" strokeLinejoin="round" />
                      <circle cx="12" cy="10" r="2.6" />
                    </svg>
                  </span>
                </div>
                <p className="house__addr">
                  {loc.addressLine1}
                  {loc.addressLine2 ? `, ${loc.addressLine2}` : ""}
                  {loc.postcode ? ` · ${loc.postcode}` : ""}
                </p>
                <div className="house__hours">
                  {loc.hours.map((h) => (
                    <div key={h.days}>
                      <span>{h.days}</span>
                      <b>{h.time}</b>
                    </div>
                  ))}
                </div>
                <p className="house__blurb">{loc.blurb}</p>
                <div className="house__zones">
                  {loc.seatingZones.map((z) => (
                    <span key={z}>{z}</span>
                  ))}
                </div>
                <a
                  className="house__phone"
                  href={`tel:${loc.phone.replace(/\s/g, "")}`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path
                      d="M5 3h3.6l1.8 4.4-2.2 1.5a12 12 0 0 0 5.9 5.9l1.5-2.2L20 14.4V18a2.5 2.5 0 0 1-2.7 2.5A16.5 16.5 0 0 1 3.5 6.7 2.5 2.5 0 0 1 5 3Z"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {loc.phone}
                </a>
              </button>
            ))}
          </div>

          {/* ------------------------------------------------ reservation -- */}
          <div className={`booking reveal ${booked ? "booking--done" : ""}`} id="reserve">
            {booked ? (
              <div className="booking__success" role="status" aria-live="polite">
                <span className="eyebrow" style={{ color: "var(--gold)" }}>
                  Table secured
                </span>
                <h4>See you soon, {booked.guestName.split(" ")[0]}.</h4>
                <div className="booking__code">{booked.confirmationCode}</div>
                <div className="booking__receipt">
                  <div>
                    <span>House</span>
                    <b>{locations.find((l) => l.slug === booked.locationSlug)?.name}</b>
                  </div>
                  <div>
                    <span>Date</span>
                    <b>
                      {new Date(`${booked.reservationDate}T12:00:00`).toLocaleDateString(
                        "en-GB",
                        { weekday: "long", day: "numeric", month: "long" },
                      )}
                    </b>
                  </div>
                  <div>
                    <span>Time</span>
                    <b>{booked.reservationTime}</b>
                  </div>
                  <div>
                    <span>Guests</span>
                    <b>{booked.guests}</b>
                  </div>
                  <div>
                    <span>Seating</span>
                    <b>{booked.seatingZone}</b>
                  </div>
                  <div style={{ borderBottom: 0 }}>
                    <span>Status</span>
                    <b style={{ color: "#9fd6b0", textTransform: "capitalize" }}>
                      {booked.status}
                    </b>
                  </div>
                </div>
                <p style={{ fontSize: 11.5, color: "rgba(247,241,232,0.46)", lineHeight: 1.6 }}>
                  Saved to the reservation ledger. Show this code at the host desk —
                  we hold the table for fifteen minutes.
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button type="button" className="btn btn--onDark btn--sm" onClick={resetBooking}>
                    <span>Book another table</span>
                  </button>
                  <a
                    className="btn btn--sm"
                    style={{ ["--btn-bg" as string]: "var(--gold)", ["--btn-fg" as string]: "#24140a", ["--btn-bd" as string]: "var(--gold)" }}
                    href={
                      booked.cancelToken
                        ? `/reservations/${booked.confirmationCode}?token=${encodeURIComponent(booked.cancelToken)}`
                        : `/reservations/${booked.confirmationCode}`
                    }
                  >
                    <span>View booking</span>
                  </a>
                </div>
              </div>
            ) : (
              <>
                <div className="booking__head">
                  <span className="eyebrow" style={{ color: "var(--gold)" }}>
                    Reserve Table
                  </span>
                  <h3>{active.name}</h3>
                  <p>
                    Live availability. Pick a service time — greyed-out slots are
                    fully booked for this zone.
                  </p>
                </div>

                <form className="booking__form" onSubmit={submit} noValidate>
                  <label className="field field--dark span-2">
                    <span>House</span>
                    <select
                      value={String(activeIdx)}
                      onChange={(e) => setActiveIdx(Number(e.target.value))}
                    >
                      {locations.map((l, i) => (
                        <option key={l.slug} value={i}>
                          {l.name} — {l.city}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field field--dark">
                    <span>Date</span>
                    <input
                      type="date"
                      value={date}
                      min={todayISO()}
                      max={maxISO()}
                      onChange={(e) => setDate(e.target.value)}
                      aria-invalid={Boolean(errors.reservationDate)}
                    />
                    {errors.reservationDate && (
                      <small className="err" style={{ color: "#f0a48f" }}>
                        {errors.reservationDate}
                      </small>
                    )}
                  </label>

                  <div className="field field--dark">
                    <span>Guests</span>
                    <div className="booking__guests">
                      <div className="stepper">
                        <button
                          type="button"
                          onClick={() => setGuests((g) => Math.max(1, g - 1))}
                          aria-label="Fewer guests"
                        >
                          −
                        </button>
                        <span>{guests}</span>
                        <button
                          type="button"
                          onClick={() => setGuests((g) => Math.min(12, g + 1))}
                          aria-label="More guests"
                        >
                          +
                        </button>
                      </div>
                      <small style={{ fontSize: 10.5, color: "rgba(247,241,232,0.42)" }}>
                        max 12
                      </small>
                    </div>
                  </div>

                  <div className="field field--dark span-2">
                    <span>Seating zone</span>
                    <div className="booking__zones" role="radiogroup" aria-label="Seating zone">
                      {active.seatingZones.map((z) => (
                        <button
                          key={z}
                          type="button"
                          role="radio"
                          aria-checked={zone === z}
                          className={`booking__zone ${zone === z ? "is-active" : ""}`}
                          onClick={() => setZone(z)}
                        >
                          {z}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="field field--dark span-2">
                    <span>Service time {time && <em style={{ color: "var(--gold-soft)", fontStyle: "normal", textTransform: "none", letterSpacing: 0 }}>— {time}</em>}</span>
                    <div className="booking__times">
                      {times.map((t) => {
                        const remaining = availability[t];
                        const full = typeof remaining === "number" && remaining <= 0;
                        return (
                          <button
                            key={t}
                            type="button"
                            disabled={full}
                            className={`booking__time ${time === t ? "is-active" : ""}`}
                            onClick={() => {
                              setTime(t);
                              setErrors((e) => ({ ...e, reservationTime: "" }));
                            }}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                    {errors.reservationTime && (
                      <small className="err" style={{ color: "#f0a48f" }}>
                        {errors.reservationTime}
                      </small>
                    )}
                  </div>

                  <label className="field field--dark">
                    <span>Guest name</span>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      placeholder="Amelia Hart"
                      aria-invalid={Boolean(errors.guestName)}
                    />
                    {errors.guestName && (
                      <small className="err" style={{ color: "#f0a48f" }}>
                        {errors.guestName}
                      </small>
                    )}
                  </label>

                  <label className="field field--dark">
                    <span>Phone</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      autoComplete="tel"
                      placeholder="+44 7700 900123"
                      aria-invalid={Boolean(errors.guestPhone)}
                    />
                    {errors.guestPhone && (
                      <small className="err" style={{ color: "#f0a48f" }}>
                        {errors.guestPhone}
                      </small>
                    )}
                  </label>

                  <label className="field field--dark span-2">
                    <span>Email (optional)</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      placeholder="amelia@studio.com"
                    />
                  </label>

                  <label className="field field--dark span-2">
                    <span>Anything we should know?</span>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Birthday, allergies, pram space, quiet corner…"
                    />
                  </label>

                  {formError && (
                    <div className="span-2 banner" style={{ background: "rgba(240,164,143,0.12)", borderColor: "rgba(240,164,143,0.3)", color: "#f6c3b4" }}>
                      {formError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn booking__submit span-2"
                    disabled={submitting}
                  >
                    <span>{submitting ? "Securing your table…" : "Confirm reservation"}</span>
                  </button>
                  <p className="booking__fine span-2">
                    Saved to Neon Postgres · Instant confirmation code · Free to cancel
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
