"use client";

import { useMemo, useState } from "react";
import { useCart } from "./cart/CartProvider";
import { formatMoney, MENU_CATEGORIES, type MenuItemDTO, type MenuCategory } from "@/lib/types";

const FALLBACK_IMAGE = "/img/menu/aurelia-signature-espresso.jpg";

const KIND_LABEL: Record<MenuCategory, string> = {
  espresso: "Espresso Bar",
  cold: "Cold Brew",
  pastry: "Pastry",
};

export default function MenuSection({ items }: { items: MenuItemDTO[] }) {
  const [filter, setFilter] = useState<"all" | MenuCategory>("all");
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const { add } = useCart();

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const i of items) map[i.category] = (map[i.category] ?? 0) + 1;
    return map;
  }, [items]);

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((i) => i.category === filter)),
    [filter, items],
  );

  const handleAdd = (item: MenuItemDTO) => {
    add({
      productType: "menu",
      slug: item.slug,
      name: item.name,
      unitPriceCents: item.priceCents,
      accent: item.accent,
      quantity: 1,
    });
    setJustAdded(item.slug);
    window.setTimeout(() => setJustAdded((v) => (v === item.slug ? null : v)), 1300);
  };

  return (
    <section id="menu" className="section menu">
      <div className="shell">
        <div className="section-head">
          <div className="section-head__copy reveal">
            <span className="eyebrow">Signature Menu</span>
            <h2 className="display">
              A short list, <em>obsessively</em> edited.
            </h2>
            <p className="lede">
              Sixteen drinks and pastries. Nothing on this menu survives a season
              unless it earns its place — each one is cupped, costed and rebuilt
              until it tastes like the house.
            </p>
          </div>
          <div className="section-head__aside reveal">
            <div className="rule" style={{ width: 120 }} />
            <p>
              Prices include service. Oat, soy, almond and Jersey milk at no
              charge — always.
            </p>
          </div>
        </div>

        <div className="menu__filters reveal" role="tablist" aria-label="Menu categories">
          {MENU_CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              role="tab"
              aria-selected={filter === c.key}
              className={`menu__filter ${filter === c.key ? "is-active" : ""}`}
              onClick={() => setFilter(c.key)}
            >
              {c.label}
              <em>{counts[c.key] ?? 0}</em>
            </button>
          ))}
        </div>

        <div className="menu__grid">
          {visible.map((item, index) => (
            <article
              key={item.slug}
              className="dish"
              style={{
                ["--dish-accent" as string]: item.accent,
                animationDelay: `${Math.min(index * 45, 360)}ms`,
              }}
            >
              <div className="dish__media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl ?? FALLBACK_IMAGE}
                  alt={item.name}
                  width={720}
                  height={540}
                  loading={index < 3 ? "eager" : "lazy"}
                  decoding="async"
                  className="dish__img"
                />
                <span className="dish__media-veil" aria-hidden="true" />
              </div>
              <div className="dish__top">
                <h3 className="dish__title">{item.name}</h3>
                <span className="dish__price">{formatMoney(item.priceCents)}</span>
              </div>
              <p className="dish__desc">{item.description}</p>
              <div className="dish__notes">
                {item.badge && <span className="tag tag--badge">{item.badge}</span>}
                {item.tastingNotes.map((n) => (
                  <span key={n} className="tag tag--dot">
                    {n}
                  </span>
                ))}
              </div>
              <div className="dish__foot">
                <span className="dish__kind">{KIND_LABEL[item.category]}</span>
                <button
                  type="button"
                  className={`addbtn ${justAdded === item.slug ? "is-added" : ""}`}
                  onClick={() => handleAdd(item)}
                  aria-label={`Add ${item.name} to cart`}
                >
                  {justAdded === item.slug ? (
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
          ))}
        </div>

        {visible.length === 0 && (
          <p className="menu__empty">Nothing in this category just now — try another.</p>
        )}
      </div>
    </section>
  );
}
