"use client";

import { useEffect, useRef } from "react";
import CoffeeBean from "./CoffeeBean";
import CupScene from "./CupScene";

type Props = {
  /** 0 → 1, drives the scene in with the hero reveal */
  engaged?: boolean;
};

/* ----------------------------------------------------------------------------
   Deterministic pseudo-random so SSR and client agree on bean placement.
---------------------------------------------------------------------------- */
function seeded(i: number, salt = 1) {
  const x = Math.sin(i * 127.1 * salt + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const BEANS = Array.from({ length: 16 }).map((_, i) => {
  const depth = i % 4; // 0 = far, 3 = near
  const scale = 0.28 + depth * 0.24 + seeded(i, 3) * 0.16; // 0.28 → 1.0
  return {
    id: i,
    x: 6 + seeded(i, 1) * 88,
    delay: -(seeded(i, 2) * 16),
    duration: 15 + seeded(i, 4) * 13,
    scale,
    blur: depth === 0 ? 2.2 : depth === 1 ? 1.1 : 0,
    opacity: 0.42 + depth * 0.17,
    drift: (seeded(i, 5) - 0.5) * 74,
    spin: 420 + seeded(i, 6) * 700,
    tone: (depth >= 2 ? "roasted" : "dark") as "roasted" | "dark" | "golden",
  };
});

export default function HeroScene({ engaged = true }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  /* ---- mouse parallax with critically-damped easing (rAF, no re-renders) --- */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      target.current = {
        x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
        y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
      };
    };
    const onLeave = () => {
      target.current = { x: 0, y: 0 };
    };

    const tick = () => {
      current.current.x += (target.current.x - current.current.x) * 0.065;
      current.current.y += (target.current.y - current.current.y) * 0.065;
      const { x, y } = current.current;
      stage.style.setProperty("--px", x.toFixed(4));
      stage.style.setProperty("--py", y.toFixed(4));
      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className={`scene ${engaged ? "is-engaged" : ""}`}
      style={{ ["--px" as string]: 0, ["--py" as string]: 0 }}
    >
      {/* ambient studio glow */}
      <div className="scene__halo" aria-hidden="true" />
      <div className="scene__floor" aria-hidden="true" />

      {/* forward-drifting beans (behind the cup) */}
      <div className="scene__beans scene__beans--back" aria-hidden="true">
        {BEANS.filter((b) => b.scale < 0.7).map((b) => (
          <span
            key={b.id}
            className="scene__bean"
            style={{
              ["--x" as string]: `${b.x}%`,
              ["--delay" as string]: `${b.delay}s`,
              ["--dur" as string]: `${b.duration}s`,
              ["--scale" as string]: b.scale,
              ["--blur" as string]: `${b.blur}px`,
              ["--opacity" as string]: b.opacity,
              ["--drift" as string]: `${b.drift}px`,
              ["--spin" as string]: `${b.spin}deg`,
            }}
          >
            <CoffeeBean variant={b.id} tone="dark" />
          </span>
        ))}
      </div>

      {/* the cup + swirling ribbon */}
      <div className="scene__rig">
        <CupScene />
      </div>

      {/* near-field beans that pass in front of the cup for real parallax */}
      <div className="scene__beans scene__beans--front" aria-hidden="true">
        {BEANS.filter((b) => b.scale >= 0.7).map((b) => (
          <span
            key={b.id}
            className="scene__bean scene__bean--front"
            style={{
              ["--x" as string]: `${b.x}%`,
              ["--delay" as string]: `${b.delay}s`,
              ["--dur" as string]: `${b.duration * 0.82}s`,
              ["--scale" as string]: b.scale,
              ["--blur" as string]: `${b.blur}px`,
              ["--opacity" as string]: Math.min(1, b.opacity + 0.16),
              ["--drift" as string]: `${b.drift * 1.3}px`,
              ["--spin" as string]: `${b.spin}deg`,
            }}
          >
            <CoffeeBean variant={b.id} tone={b.tone} />
          </span>
        ))}
      </div>
    </div>
  );
}
