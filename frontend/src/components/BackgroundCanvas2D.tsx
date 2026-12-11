"use client";

import { MutableRefObject, useEffect, useRef } from "react";
import type { PointerTracker, ThemeMode } from "./BackgroundCanvas3D";

interface Props {
  theme: ThemeMode;
  ecoMode: boolean;
  pointerRef: MutableRefObject<PointerTracker>;
}

export function BackgroundCanvas2D({ theme, ecoMode, pointerRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ theme, ecoMode });

  useEffect(() => {
    stateRef.current.theme = theme;
  }, [theme]);

  useEffect(() => {
    stateRef.current.ecoMode = ecoMode;
  }, [ecoMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let lastMx = w / 2;
    let lastMy = h / 2;
    let mvx = 0;
    let mvy = 0;
    let last2DFrame = 0;
    let paused = document.hidden;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);
    resize();

    const handleVisibility = () => {
      paused = document.hidden;
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const embers = Array.from({ length: 22 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.5 + Math.random() * 2.6,
      vx: -0.2 - Math.random() * 0.28,
      vy: -0.15 - Math.random() * 0.32,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.02,
      accent: Math.random() > 0.55,
    }));

    let rafId = 0;
    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      if (paused) return;
      if (stateRef.current.ecoMode && now - last2DFrame < 33) return;
      last2DFrame = now;

      const ptr = pointerRef.current;
      mvx = (ptr.x - lastMx) * 0.03;
      mvy = (ptr.y - lastMy) * 0.03;
      lastMx = ptr.x;
      lastMy = ptr.y;

      ctx.clearRect(0, 0, w, h);
      const isUrushi = stateRef.current.theme === "urushi";
      const cA = isUrushi ? "rgba(62,216,168,0.45)" : "rgba(234,76,61,0.45)";
      const cG = isUrushi ? "rgba(236,139,111,0.38)" : "rgba(221,182,107,0.38)";

      for (let i = 0; i < embers.length; i++) {
        const p = embers[i];
        p.x += p.vx + mvx * 0.12;
        p.y += p.vy + mvy * 0.12;
        p.rot += p.vr;
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.accent ? cA : cG;
        ctx.beginPath();
        ctx.moveTo(0, -p.r);
        ctx.lineTo(p.r * 0.55, 0);
        ctx.lineTo(0, p.r);
        ctx.lineTo(-p.r * 0.55, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [pointerRef]);

  return <canvas ref={canvasRef} id="bg-2d-canvas" aria-hidden="true" />;
}
