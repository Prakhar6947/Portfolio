"use client";

import { useEffect, useRef } from "react";
import type { ThemeMode } from "./BackgroundCanvas3D";

const SECTIONS = [
  { id: "atelier", label: "01 ATELIER" },
  { id: "works", label: "02 WORKS (07)" },
  { id: "telemetry", label: "03 TELEMETRY" },
  { id: "chronicle", label: "04 CHRONICLE" },
  { id: "stack", label: "05 STACK" },
  { id: "contact", label: "06 CONTACT" },
];

interface Props {
  activeSection: string;
  theme: ThemeMode;
  ecoMode: boolean;
  onOpenCmd: () => void;
  onToggleTheme: () => void;
  onTogglePerf: () => void;
  onInspect3D: () => void;
  onOpenPanda: () => void;
  onOpenNavDrawer: () => void;
}

export function FloatingNavbar({
  activeSection,
  theme,
  ecoMode,
  onOpenCmd,
  onToggleTheme,
  onTogglePerf,
  onInspect3D,
  onOpenPanda,
  onOpenNavDrawer,
}: Props) {
  const trackRef = useRef<HTMLElement | null>(null);
  const sliderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const moveSlider = () => {
      const track = trackRef.current;
      const slider = sliderRef.current;
      if (!track || !slider || track.offsetParent === null) return;
      const activeEl = track.querySelector<HTMLElement>(`.nav-link[data-sec="${activeSection}"]`);
      if (!activeEl) return;
      const tr = track.getBoundingClientRect();
      const lr = activeEl.getBoundingClientRect();
      slider.style.width = `${lr.width}px`;
      slider.style.transform = `translateX(${lr.left - tr.left - 4}px)`;
    };

    moveSlider();
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(moveSlider).catch(() => {});
    }
    window.addEventListener("resize", moveSlider);
    return () => window.removeEventListener("resize", moveSlider);
  }, [activeSection]);

  return (
    <div className="nav-shell">
      <header className="topbar-capsule">
        <a href="#atelier" className="brand-seal">
          <span className="hanko">修</span>
          <span>PG / 26</span>
        </a>

        <nav ref={trackRef} className="nav-track" aria-label="Section Jump Navigation">
          <div ref={sliderRef} className="nav-pill-slider" />
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              data-sec={s.id}
              className={`nav-link${activeSection === s.id ? " active" : ""}`}
            >
              {s.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button type="button" className="glass-btn hide-sm" onClick={onOpenCmd} title="Quick Jump">
            ⌘K
          </button>
          <button
            type="button"
            className="glass-btn hide-sm"
            onClick={onToggleTheme}
            title="Switch Dark Theme"
          >
            {theme === "aizome" ? "藍墨 AIZOME" : "漆黒 URUSHI"}
          </button>
          <button
            type="button"
            className="glass-btn hide-sm"
            onClick={onTogglePerf}
            title="Performance Governor (HD / ECO)"
          >
            {ecoMode ? "ECO · 30" : "HD · 60"}
          </button>
          <button type="button" className="glass-btn hide-sm" onClick={onInspect3D}>
            [ INSPECT 3D ]
          </button>
          <button type="button" className="glass-btn" onClick={onOpenPanda}>
            [ 🐼 AI PANDA ]
          </button>
          <button type="button" className="accent-pill" onClick={onOpenNavDrawer}>
            [ MENU + ]
          </button>
        </div>
      </header>
    </div>
  );
}
