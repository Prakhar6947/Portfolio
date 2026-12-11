"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectItem } from "@/data/portfolio";
import { ProjectDiagram } from "./ProjectDiagram";

interface Props {
  project: ProjectItem | null;
  onClose: () => void;
}

export function MonographModal({ project, onClose }: Props) {
  const drawerRef = useRef<HTMLElement | null>(null);
  const [renderedProject, setRenderedProject] = useState<ProjectItem | null>(project);

  useEffect(() => {
    if (project) {
      setRenderedProject(project);
      if (drawerRef.current) drawerRef.current.scrollTop = 0;
      return;
    }
    const timer = setTimeout(() => setRenderedProject(null), 420);
    return () => clearTimeout(timer);
  }, [project]);

  return (
    <div
      className={`modal-backdrop${project ? " open" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {renderedProject && (
        <article ref={drawerRef} className="mono-drawer" role="dialog" aria-modal="true">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: "0.9rem",
              borderBottom: "1px solid var(--glass-border)",
            }}
          >
            <span className="mono" style={{ fontSize: "0.74rem", color: "var(--accent)" }}>
              PROJECT {renderedProject.num} / 07
            </span>
            <button type="button" className="glass-btn" onClick={onClose}>
              CLOSE [ESC]
            </button>
          </div>

          <div>
            <h2 className="serif" style={{ fontSize: "clamp(2.2rem, 4vw, 3.2rem)", lineHeight: 1.05 }}>
              {renderedProject.name}
            </h2>
            <p style={{ color: "var(--muted)", marginTop: "0.4rem" }}>{renderedProject.subtitle}</p>
          </div>

          <div className="diagram-frame">
            <div
              className="mono"
              style={{
                fontSize: "0.65rem",
                color: "var(--gold)",
                marginBottom: "0.65rem",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>
                FIG {renderedProject.num} // {renderedProject.name.toUpperCase()} TOPOLOGY
              </span>
              <span>2D LIVE DATA FLOW</span>
            </div>
            <ProjectDiagram projectId={renderedProject.id} />
          </div>

          <div className="metrics-4">
            {renderedProject.metrics.map((m) => (
              <div key={m.l} className="metric-box">
                <div className="serif" style={{ fontSize: "1.6rem" }}>
                  {m.v}
                </div>
                <div className="mono" style={{ fontSize: "0.64rem", color: "var(--muted)" }}>
                  {m.l}
                </div>
              </div>
            ))}
          </div>

          <div>
            <div className="mono" style={{ fontSize: "0.7rem", color: "var(--gold)", marginBottom: "0.5rem" }}>
              ENGINEERING HIGHLIGHTS
            </div>
            <ul className="editorial-bullets">
              {renderedProject.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            {renderedProject.stack.map((s) => (
              <span key={s} className="chip">
                {s}
              </span>
            ))}
          </div>

          <div
            className="btn-row"
            style={{
              marginTop: "0.25rem",
              paddingTop: "1rem",
              borderTop: "1px solid var(--glass-border)",
            }}
          >
            {renderedProject.live && (
              <a
                className="btn-primary"
                href={renderedProject.live}
                target="_blank"
                rel="noopener noreferrer"
              >
                Launch Live Demo ↗
              </a>
            )}
            <a
              className="btn-secondary"
              href={renderedProject.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              Inspect GitHub Repo ↗
            </a>
          </div>
        </article>
      )}
    </div>
  );
}
