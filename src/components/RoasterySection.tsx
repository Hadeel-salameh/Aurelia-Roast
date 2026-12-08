"use client";

import { useState } from "react";
import { useCart } from "./cart/CartProvider";
import {
  formatMoney,
  GRIND_PROFILES,
  type BeanDTO,
  type GrindProfile,
} from "@/lib/types";

const ROAST_LABEL: Record<string, string> = {
  light: "Light",
  "light-medium": "Light-Medium",
  medium: "Medium",
  "medium-dark": "Medium-Dark",
  dark: "Dark",
};

export default function RoasterySection({ beans }: { beans: BeanDTO[] }) {
  const [grinds, setGrinds] = useState<Record<string, GrindProfile>>(() =>
    Object.fromEntries(beans.map((b) => [b.slug, "whole-bean" as GrindProfile])),
  );
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const { add, openCart } = useCart();

  const setGrind = (slug: string, g: GrindProfile) =>
    setGrinds((prev) => ({ ...prev, [slug]: g }));

  const handleAdd = (bean: BeanDTO) => {
    const grind = grinds[bean.slug] ?? "whole-bean";
    const profile = GRIND_PROFILES.find((g) => g.key === grind);
    add({
      productType: "bean",
      slug: bean.slug,
      name: bean.name,
      unitPriceCents: bean.priceCents,
      accent: bean.accent,
      variant: grind,
      variantLabel: profile?.label ?? "Whole Bean",
      meta: `${bean.bagWeightGrams}g · ${bean.origin}`,
      quantity: 1,
    });
    setJustAdded(bean.slug);
    window.setTimeout(() => setJustAdded((v) => (v === bean.slug ? null : v)), 1400);
  };

  return (
    <section id="roastery" className="section roastery">
      <div className="shell">
        <div className="roastery__head">
          <div className="section-head__copy reveal">
            <span className="eyebrow" style={{ color: "var(--gold)" }}>
              The Roastery
            </span>
            <h2 className="display">
              Single origins, <em>named</em> and dated.
            </h2>
            <p className="lede">
              Six lots currently on the cooling tray. Choose your grind — we
              calibrate the burrs per profile, seal the bag within the hour and
              print the roast date by hand.
            </p>
          </div>
          <div className="roastery__chips reveal">
            <span className="roastery__chip roastery__chip--gold">Roasted to order</span>
            <span className="roastery__chip">Free courier over £45</span>
            <span className="roastery__chip">Traceable to farm</span>
          </div>
        </div>

        <div className="roastery__grid">
          {beans.map((bean, index) => {
            const activeGrind = grinds[bean.slug] ?? "whole-bean";
            const profile = GRIND_PROFILES.find((g) => g.key === activeGrind);
            return (
              <article
                key={bean.slug}
                className="bean-card"
                style={{
                  ["--bean-accent" as string]: bean.accent,
                  animationDelay: `${index * 60}ms`,
                }}
              >
                <div className="bean-card__head">
                  <div>
                    <span className="bean-card__origin">{bean.origin}</span>
                    <h3 className="bean-card__name">{bean.name}</h3>
                    <p className="bean-card__region">
                      {bean.region}
                      {bean.producer ? ` · ${bean.producer}` : ""}
                    </p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                    {bean.isLimited && <span className="limited">Limited lot</span>}
                    <div className="bean-card__price">
                      {formatMoney(bean.priceCents)}
                      <span>{bean.bagWeightGrams}g bag</span>
                    </div>
                  </div>
                </div>

                <dl className="bean-card__meta">
                  <div>
                    <dt>Elevation</dt>
                    <dd>{bean.elevation}</dd>
                  </div>
                  <div>
                    <dt>Process</dt>
                    <dd>{bean.process}</dd>
                  </div>
                  <div>
                    <dt>Varietal</dt>
                    <dd>{bean.varietal ?? "—"}</dd>
                  </div>
                  <div>
                    <dt>Roast</dt>
                    <dd>{ROAST_LABEL[bean.roastLevel] ?? bean.roastLevel}</dd>
                  </div>
                </dl>

                <div className="roast">
                  <span className="roast__bars" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <i key={n} className={n <= bean.roastScore ? "is-on" : ""} />
                    ))}
                  </span>
                  <span className="roast__label">
                    {ROAST_LABEL[bean.roastLevel] ?? bean.roastLevel} roast · {bean.roastScore}
                    /5
                  </span>
                </div>

                <div className="bean-card__notes">
                  {bean.tastingNotes.map((n) => (
                    <span key={n} className="tag tag--dot">
                      {n}
                    </span>
                  ))}
                </div>

                <p className="bean-card__desc">{bean.description}</p>

                <div className="grind">
                  <div className="grind__label">
                    <span>Grind profile</span>
                    <em>{profile?.hint}</em>
                  </div>
                  <div className="grind__opts" role="radiogroup" aria-label="Grind profile">
                    {GRIND_PROFILES.map((g) => (
                      <button
                        key={g.key}
                        type="button"
                        role="radio"
                        aria-checked={activeGrind === g.key}
                        className={`grind__opt ${activeGrind === g.key ? "is-active" : ""}`}
                        onClick={() => setGrind(bean.slug, g.key)}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bean-card__foot">
                  <span
                    className="tag"
                    style={{
                      background: "none",
                      border: 0,
                      padding: 0,
                      letterSpacing: "0.16em",
                      color: "rgba(247,241,232,0.5)",
                    }}
                  >
                    {profile?.label}
                  </span>
                  <button
                    type="button"
                    className={`addbtn ${justAdded === bean.slug ? "is-added" : ""}`}
                    onClick={() => handleAdd(bean)}
                  >
                    {justAdded === bean.slug ? (
                      <>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                          <path d="M4 12.5l5 5L20 6.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Added
                      </>
                    ) : (
                      <>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                        </svg>
                        Add to Cart
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="reveal" style={{ marginTop: 34, display: "flex", justifyContent: "center" }}>
          <button type="button" className="btn btn--onDark" onClick={openCart}>
            <span>Review your basket</span>
          </button>
        </div>
      </div>
    </section>
  );
}
