"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  children: React.ReactNode;
  scene?: React.ReactNode;
  prelude: React.ReactNode;
};

const VIDEO_SRC =
  "https://videos.pexels.com/video-files/7487663/7487663-hd_1920_1080_24fps.mp4";
/** Exactly 3.0s of clean, unobstructed video before the reveal. */
const REVEAL_AFTER_MS = 3000;

export default function VideoHero({ children, scene, prelude }: Props) {
  const [revealed, setRevealed] = useState(false);
  const [videoBroken, setVideoBroken] = useState(false);
  const [runId, setRunId] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timerRef = useRef<number | null>(null);

  const startTimer = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setRevealed(true), REVEAL_AFTER_MS);
  }, []);

  /* ---- initial mount: start the 3s clock immediately ---- */
  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [startTimer]);

  /* ---- pin the video to its opening frames so the first 3 s stay clean ---- */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onLoaded = () => {
      v.currentTime = 0;
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => undefined);
    };
    if (v.readyState >= 2) onLoaded();
    v.addEventListener("loadeddata", onLoaded);
    return () => v.removeEventListener("loadeddata", onLoaded);
  }, []);

  /* ---- replay: rewind video + restart the 3s clock ---- */
  const replay = useCallback(() => {
    setRevealed(false);
    const v = videoRef.current;
    if (v) {
      try {
        v.currentTime = 0;
        const p = v.play();
        if (p && typeof p.catch === "function") p.catch(() => undefined);
      } catch {
        /* ignore */
      }
    }
    setRunId((n) => n + 1);
    startTimer();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [startTimer]);

  /* ---- canvas fallback only when the video actually fails ---- */
  useEffect(() => {
    if (!videoBroken) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    type Grain = { x: number; y: number; vy: number; vx: number; r: number; a: number; spin: number };
    let grains: Grain[] = [];

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(190, Math.max(70, (w * h) / 15000)));
      grains = Array.from({ length: count }).map(() => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vy: 26 + Math.random() * 70,
        vx: -14 + Math.random() * 28,
        r: 2.4 + Math.random() * 5.4,
        a: 0.16 + Math.random() * 0.6,
        spin: Math.random() * Math.PI,
      }));
    };

    resize();
    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    let last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const grad = ctx.createLinearGradient(0, 0, w * 0.4, h);
      grad.addColorStop(0, "#150b05");
      grad.addColorStop(0.46, "#33200f");
      grad.addColorStop(1, "#0d0603");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(w * 0.32, h * 0.3, 0, w * 0.32, h * 0.3, w * 0.7);
      glow.addColorStop(0, "rgba(217,160,102,0.30)");
      glow.addColorStop(1, "rgba(217,160,102,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      for (const g of grains) {
        g.y += g.vy * dt;
        g.x += g.vx * dt;
        g.spin += dt * 1.6;
        if (g.y - g.r > h + 20) {
          g.y = -20;
          g.x = Math.random() * w;
        }
        if (g.x < -20) g.x = w + 20;
        if (g.x > w + 20) g.x = -20;

        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.spin);
        ctx.globalAlpha = g.a;
        const shell = ctx.createRadialGradient(-g.r * 0.3, -g.r * 0.4, 0, 0, 0, g.r);
        shell.addColorStop(0, "#c78a52");
        shell.addColorStop(0.55, "#6f4423");
        shell.addColorStop(1, "#1d0f05");
        ctx.fillStyle = shell;
        ctx.beginPath();
        ctx.ellipse(0, 0, g.r, g.r * 1.32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(20,10,4,0.7)";
        ctx.lineWidth = Math.max(0.6, g.r * 0.2);
        ctx.beginPath();
        ctx.moveTo(0, -g.r * 1.05);
        ctx.quadraticCurveTo(g.r * 0.34, 0, 0, g.r * 1.05);
        ctx.stroke();
        ctx.restore();
      }

      const vignette = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.78);
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(0,0,0,0.72)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [videoBroken]);

  return (
    <section
      id="top"
      className={`hero ${revealed ? "is-revealed" : ""}`}
      aria-label="Aurelia Roast — artisanal roastery"
    >
      {/* ------------------------------------------------------------ media -- */}
      <div className="hero__media">
        <video
          key={runId}
          ref={videoRef}
          className="hero__video"
          poster="https://images.pexels.com/videos/7487663/barista-bean-blur-breakfast-7487663.jpeg?auto=compress&cs=tinysrgb&h=627&fit=crop&w=1200"
          src={VIDEO_SRC}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onError={() => setVideoBroken(true)}
        />
        <canvas
          ref={canvasRef}
          className={`hero__canvas ${videoBroken ? "is-live" : ""}`}
          aria-hidden="true"
        />
        <div className="hero__scrim" aria-hidden="true" />
        <div className="hero__veil" aria-hidden="true" />
      </div>

      {/* ------------------------------------------------------------ stage -- */}
      <div className="hero__stage shell">
        <div className="hero__grid">
          <div className="hero__copy">
            {children}
            <div className="hero__tools">
              <button type="button" className="hero__tool" onClick={replay}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7" strokeLinecap="round" />
                  <path d="M3 4v5h5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Replay Intro
              </button>
            </div>
          </div>
          {scene ? <div className="hero__scene-wrap">{scene}</div> : null}
        </div>
      </div>

      {/* --------------------------------------------------------- prelude --- */}
      <div className="hero__prelude" aria-hidden={revealed}>
        {prelude}
      </div>

      <div className="hero__scroll" aria-hidden="true">
        <span>Scroll</span>
        <i />
      </div>
    </section>
  );
}
