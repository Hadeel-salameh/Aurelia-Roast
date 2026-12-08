"use client";

import { useEffect, useState } from "react";
import Emblem from "./Emblem";
import { useCart } from "./cart/CartProvider";

const LINKS = [
  { href: "#story", label: "Our Story" },
  { href: "#menu", label: "Menu" },
  { href: "#roastery", label: "Roastery" },
  { href: "#reviews", label: "Reviews" },
  { href: "#locations", label: "Locations" },
];

export default function Navbar() {
  const [stuck, setStuck] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState("");
  const { totals, openCart, hydrated } = useCart();

  /**
   * Smooth-scroll to the reservation card and put the caret in the guest-name
   * field.
   *
   * We compute the offset ourselves instead of relying on `scrollIntoView`:
   * the card is taller than a phone viewport, so `block: "center"` would push
   * its header off-screen, and `block: "start"` is beaten by the sticky navbar.
   */
  const goReserve = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("reserve");
    if (!target) return; // no section mounted — let the browser follow #reserve

    e.preventDefault();
    setMobileOpen(false);
    target.classList.add("is-in"); // never let a reveal animation hide it

    const navOffset = window.innerWidth <= 980 ? 84 : 96;
    const centered = target.getBoundingClientRect().height < window.innerHeight - 120;
    const y = centered
      ? window.scrollY + target.getBoundingClientRect().top -
        Math.max(0, (window.innerHeight - target.getBoundingClientRect().height) / 2)
      : window.scrollY + target.getBoundingClientRect().top - navOffset;

    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });

    // Focus the guest-name field (not the <select>: focusing a select opens a
    // picker on phones and Chromium ignores preventScroll for it).
    window.setTimeout(() => {
      const field = target.querySelector<HTMLElement>(
        'input[autocomplete="name"], input[type="text"], input[type="tel"], textarea',
      );
      if (!field) return;
      field.focus({ preventScroll: true });
      // re-assert the position in case focus nudged it
      const drift = Math.abs(window.scrollY - Math.max(0, y));
      if (drift > 4) window.scrollTo({ top: Math.max(0, y), behavior: "auto" });
    }, 620);
  };

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* section spy */
  useEffect(() => {
    const ids = LINKS.map((l) => l.href.slice(1));
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(`#${visible.target.id}`);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.2, 0.6] },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <>
      <header className={`nav ${stuck ? "is-stuck" : ""}`}>
        <div className="nav__inner shell">
          <a href="#top" className="brandmark" aria-label="Aurelia Roast — home">
            <Emblem className="brandmark__seal" tone={stuck ? "espresso" : "gold"} />
            <span className="brandmark__type">
              <span className="brandmark__name">Aurelia</span>
              <span className="brandmark__sub">Roast · Est. 2014</span>
            </span>
          </a>

          <nav className="nav__links" aria-label="Primary">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={`nav__link ${active === l.href ? "is-active" : ""}`}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="nav__actions">
            <a href="#reserve" className="btn btn--sm nav__reserve" onClick={goReserve}>
              <span>Reserve Table</span>
            </a>
            <button
              type="button"
              className="cartbtn"
              onClick={openCart}
              aria-label={`Open cart — ${totals.itemsCount} item${
                totals.itemsCount === 1 ? "" : "s"
              }`}
            >
              <svg
                className="cartbtn__icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path
                  d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z"
                  strokeLinejoin="round"
                />
                <path d="M9 7a3 3 0 0 1 6 0" strokeLinecap="round" />
              </svg>
              <span className="cartbtn__label">Cart</span>
              {hydrated && totals.itemsCount > 0 && (
                <span key={totals.itemsCount} className="cartbtn__badge is-bump">
                  {totals.itemsCount}
                </span>
              )}
            </button>
            <button
              type="button"
              className="nav__burger"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation"
              onClick={() => setMobileOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div className={`nav__mobile ${mobileOpen ? "is-open" : ""}`}>
        {LINKS.map((l, i) => (
          <a
            key={l.href}
            href={l.href}
            onClick={() => setMobileOpen(false)}
            style={{ transitionDelay: `${60 + i * 55}ms` }}
          >
            {l.label}
            <span>0{i + 1}</span>
          </a>
        ))}
        <a
          href="#reserve"
          onClick={goReserve}
          style={{ transitionDelay: `${60 + LINKS.length * 55}ms` }}
        >
          Reserve Table
          <span>06</span>
        </a>
      </div>
    </>
  );
}
