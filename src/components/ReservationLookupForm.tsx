"use client";

import { useState } from "react";
import Link from "next/link";
import type { ReservationDTO } from "@/lib/types";

export default function ReservationLookupForm() {
  const [code, setCode] = useState("");
  const [booking, setBooking] = useState<ReservationDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setBooking(null);
    try {
      const res = await fetch(`/api/reservations/${encodeURIComponent(code.trim())}`);
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error ?? "We couldn't find that booking.");
        return;
      }
      setBooking(json.data as ReservationDTO);
    } catch {
      setError("Network hiccup — please try again.");
    } finally {
      setLoading(false);
    }
  };

  const cancel = async () => {
    if (!booking) return;
    setCancelling(true);
    try {
      const res = await fetch(
        `/api/reservations/${encodeURIComponent(booking.confirmationCode)}`,
        { method: "DELETE" },
      );
      const json = await res.json();
      if (res.ok && json.ok) {
        setBooking({ ...booking, status: "cancelled" });
      } else {
        setError(json.error ?? "Couldn't cancel that booking.");
      }
    } catch {
      setError("Network hiccup — please try again.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <form className="lookup__form" onSubmit={submit}>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="RSV-XXXXXX"
          aria-label="Reservation code"
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Looking…" : "Find table"}
        </button>
      </form>

      {error && <div className="banner">{error}</div>}

      {booking && (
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
            <h2 style={{ margin: 0 }}>{booking.confirmationCode}</h2>
            <span className="pill" style={{ background: booking.status === "cancelled" ? "rgba(180,71,47,0.24)" : undefined, color: booking.status === "cancelled" ? "#f0a48f" : undefined }}>
              {booking.status}
            </span>
          </div>
          <div className="lookup__items">
            <div>
              <span>Guest</span>
              <span>{booking.guestName}</span>
            </div>
            <div>
              <span>House</span>
              <span>{booking.locationSlug.replace(/-/g, " ")}</span>
            </div>
            <div>
              <span>Date</span>
              <span>
                {new Date(`${booking.reservationDate}T12:00:00`).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}{" "}
                · {booking.reservationTime}
              </span>
            </div>
            <div>
              <span>Guests</span>
              <span>{booking.guests}</span>
            </div>
            <div>
              <span>Seating</span>
              <span>{booking.seatingZone}</span>
            </div>
          </div>
          {booking.status !== "cancelled" && (
            <button
              type="button"
              className="lookup__back"
              style={{ color: "#f0a48f", background: "none", border: 0 }}
              onClick={cancel}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling…" : "Cancel this reservation"}
            </button>
          )}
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
