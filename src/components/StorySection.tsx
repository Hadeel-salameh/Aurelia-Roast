"use client";

import { useEffect, useRef } from "react";
import CoffeeBean from "./CoffeeBean";

/**
 * Architectural split-screen with a coffee bean that cascades down the gold
 * centre seam in lock-step with the user's scroll, settling at the end.
 */
export default function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const beanRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const progress = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    const bean = beanRef.current;
    if (!section || !bean) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const measure = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the section top hits 82% of the viewport, 1 at section bottom
      const start = vh * 0.82;
      const raw = (start - rect.top) / (rect.height + start - vh * 0.12);
      return Math.min(1, Math.max(0, raw));
    };

    const render = () => {
      const p = progress.current;
      const travel = section.clientHeight * 0.74;
      const y = p * travel;
      const rotate = p * 980;
      const sway = Math.sin(p * Math.PI * 2.4) * 20 * (1 - p * 0.55);
      const scale = 0.84 + Math.sin(p * Math.PI) * 0.3;
      bean.style.transform = `translate3d(${sway.toFixed(
        2,
      )}px, ${y.toFixed(2)}px, 0) rotate(${rotate.toFixed(
        1,
      )}deg) scale(${scale.toFixed(3)})`;
    };

    const onScroll = () => {
      progress.current = measure();
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        render();
      });
    };

    if (reduced) {
      progress.current = 0.5;
      render();
      return;
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(rafRef.current);
      // Reset the handle: a cancelled frame id must never block future renders
      // (React StrictMode mounts, unmounts and re-mounts effects in dev).
      rafRef.current = 0;
    };
  }, []);

  return (
    <section id="story" className="story" ref={sectionRef} aria-label="Our story">
      <div className="story__half story__half--cream">
        <div className="story__inner reveal">
          <span className="eyebrow">Our Story · Chapter One</span>
          <h2 className="display">
            Roasted in small
            <br />
            batches, <em>poured</em>
            <br />
            with intent.
          </h2>
          <p className="lede">
            AURELIA ROAST began in a Mayfair basement in 2014 with a 1956 Probat,
            three burlap sacks of Yirgacheffe and a stubborn belief that coffee
            deserves the same care as a fine wine. Twelve years on, we still roast
            no more than 24 kilograms at a time — because smaller batches let us
            chase nuance instead of volume.
          </p>

          <div className="story__pillars">
            <div className="story__pillar">
              <span>01</span>
              <div>
                <h4>Sourced by relationship</h4>
                <p>
                  We buy directly from fourteen producers across four continents,
                  at prices averaging 2.4× the Fairtrade floor.
                </p>
              </div>
            </div>
            <div className="story__pillar">
              <span>02</span>
              <div>
                <h4>Roasted to order</h4>
                <p>
                  Every retail bag is roasted the morning it ships. No warehouse
                  rest, no stale shelf life.
                </p>
              </div>
            </div>
          </div>

          <div className="story__signature">
            <i />
            Elodie Marchand, Founding Roaster
          </div>
        </div>
      </div>

      <div className="story__half story__half--dark">
        <div className="story__inner reveal">
          <span className="eyebrow" style={{ color: "var(--gold)" }}>
            The Craft · Chapter Two
          </span>
          <h2 className="display">
            Ten degrees
            <br />
            change
            <br />
            <em>everything.</em>
          </h2>
          <p className="lede">
            Our roast profile lives inside a window of less than ten degrees
            Celsius. Push past it and the florals collapse into smoke; fall short
            and the sweetness never develops. Every batch is cupped three times
            — at drop, at rest, and at dispatch.
          </p>

          <div className="story__statline">
            <div>
              <strong>24kg</strong>
              <span>Max batch</span>
            </div>
            <div>
              <strong>14</strong>
              <span>Producer partners</span>
            </div>
            <div>
              <strong>3×</strong>
              <span>Cupped per lot</span>
            </div>
            <div>
              <strong>89.4</strong>
              <span>Avg. SCA score</span>
            </div>
          </div>

          <div className="story__pillars">
            <div className="story__pillar">
              <span>03</span>
              <div>
                <h4>The 8-minute curve</h4>
                <p>
                  A hand-logged roast curve for every kilogram, archived and
                  cross-referenced against cupping scores.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="story__seam" aria-hidden="true" />

      <div className="story__bean-track" aria-hidden="true">
        <div className="story__bean" ref={beanRef}>
          <CoffeeBean variant={99} tone="roasted" />
        </div>
      </div>
    </section>
  );
}
