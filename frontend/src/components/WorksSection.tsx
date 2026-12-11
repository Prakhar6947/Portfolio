"use client";

import { useEffect, useRef, useState } from "react";
import {
  PROJECTS,
  type PandaEmotion,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/portfolio";
import { ProjectDiagram } from "./ProjectDiagram";

interface Props {
  onOpenProject: (project: ProjectItem) => void;
  onPandaEmotion: (emo: PandaEmotion) => void;
}

export function WorksSection({ onOpenProject, onPandaEmotion }: Props) {
  const [cat, setCat] = useState<"all" | ProjectCategory>("all");
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);
  const [popoverPos, setPopoverPos] = useState({ left: 24, top: 100 });
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  const items = cat === "all" ? PROJECTS : PROJECTS.filter((p) => p.cat === cat);

  const positionPopover = (clientX: number, clientY: number) => {
    if (typeof window === "undefined") return;
    const pw = Math.min(470, window.innerWidth - 28);
    const ph = 185;
    let left = (clientX || window.innerWidth * 0.5) + 22;
    let top = (clientY || window.innerHeight * 0.4) - 40;
    if (left + pw > window.innerWidth - 14) {
      left = Math.max(14, (clientX || window.innerWidth * 0.5) - pw - 22);
    }
    if (top + ph > window.innerHeight - 14) {
      top = window.innerHeight - ph - 14;
    }
    if (top < 84) top = 84;
    setPopoverPos({ left, top });
  };

  const showPopover = (p: ProjectItem, clientX: number, clientY: number) => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    positionPopover(clientX, clientY);
    setHoveredProject(p);
  };

  const hidePopover = () => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setHoveredProject(null), 120);
  };

  return (
    <section className="chapter" id="works">
      <div className="marginalia">零二 · 作品</div>
      <div className="eyebrow">
        02 / EXHIBITION INDEX · HOVER ANY CARD FOR LIVE 2D ARCHITECTURE
      </div>
      <h2 className="section-title">
        Selected <em>Works</em>
      </h2>
      <p className="lead">
        Seven shipped full-stack, agentic AI, robotics, and generative diffusion systems. Hover any card to preview its live 2D topology, or click to inspect the full engineering monograph.
      </p>

      <div className="filter-bar">
        <button
          type="button"
          className={`filter-btn${cat === "all" ? " active" : ""}`}
          onClick={() => setCat("all")}
        >
          ALL (07)
        </button>
        <button
          type="button"
          className={`filter-btn${cat === "ai" ? " active" : ""}`}
          onClick={() => setCat("ai")}
        >
          AGENTIC AI &amp; LLMS (03)
        </button>
        <button
          type="button"
          className={`filter-btn${cat === "fullstack" ? " active" : ""}`}
          onClick={() => setCat("fullstack")}
        >
          FULL-STACK SYSTEMS (02)
        </button>
        <button
          type="button"
          className={`filter-btn${cat === "ml" ? " active" : ""}`}
          onClick={() => setCat("ml")}
        >
          ROBOTICS &amp; DIFFUSION (02)
        </button>
      </div>

      <div className="works-grid">
        {items.map((p) => (
          <div
            key={p.id}
            className="lg-panel project-card"
            onClick={() => {
              if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
              setHoveredProject(null);
              onOpenProject(p);
            }}
            onMouseEnter={(e) => {
              if (window.innerWidth > 900) {
                showPopover(p, e.clientX, e.clientY);
              }
              onPandaEmotion("curious");
            }}
            onMouseMove={(e) => {
              if (window.innerWidth > 900 && hoveredProject?.id === p.id) {
                positionPopover(e.clientX, e.clientY);
              }
            }}
            onMouseLeave={hidePopover}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <span className="mono" style={{ fontSize: "0.69rem", color: "var(--accent)" }}>
                  {p.num} // {p.cat.toUpperCase()}
                </span>
                <button
                  type="button"
                  className="glass-btn"
                  style={{ padding: "0.25rem 0.6rem", fontSize: "0.6rem" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    showPopover(p, e.clientX, e.clientY);
                    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
                    hideTimerRef.current = setTimeout(() => setHoveredProject(null), 4200);
                  }}
                >
                  PREVIEW ARCH ↗
                </button>
              </div>
              <h3 className="project-title">{p.name}</h3>
              <div style={{ fontSize: "0.86rem", color: "var(--gold)", marginTop: "0.2rem" }}>
                {p.subtitle}
              </div>
              <p style={{ fontSize: "0.89rem", color: "var(--muted)", marginTop: "0.65rem" }}>
                {p.summary}
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.38rem" }}>
              {p.stack.slice(0, 5).map((s) => (
                <span key={s} className="chip">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Floating Live Architecture Hover Popover */}
      <div
        className={`arch-popover${hoveredProject ? " visible" : ""}`}
        style={{ left: `${popoverPos.left}px`, top: `${popoverPos.top}px` }}
        aria-hidden={!hoveredProject}
      >
        {hoveredProject && (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.55rem",
              }}
            >
              <span className="mono" style={{ fontSize: "0.65rem", color: "var(--gold)" }}>
                {hoveredProject.num} // {hoveredProject.name.toUpperCase()} ARCHITECTURE
              </span>
              <span className="mono" style={{ fontSize: "0.62rem", color: "var(--accent)" }}>
                {hoveredProject.metrics[0]?.v} {hoveredProject.metrics[0]?.l} · CLICK FOR MONOGRAPH
              </span>
            </div>
            <ProjectDiagram projectId={hoveredProject.id} />
          </>
        )}
      </div>
    </section>
  );
}
