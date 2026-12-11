"use client";

import { useState } from "react";
import { PROJECTS, TECH_DOMAINS, type ProjectItem } from "@/data/portfolio";

interface Props {
  onOpenProject: (project: ProjectItem) => void;
}

export function StackSection({ onOpenProject }: Props) {
  const [activeSkill, setActiveSkill] = useState<string | null>(null);

  const matchedProjects = activeSkill
    ? PROJECTS.filter((p) => {
        const q = activeSkill.toLowerCase().split(" ")[0];
        return (
          p.stack.some((st) => st.toLowerCase().includes(q)) ||
          p.summary.toLowerCase().includes(q)
        );
      })
    : [];

  return (
    <section className="chapter" id="stack">
      <div className="marginalia">零五 · 技術</div>
      <div className="eyebrow">05 / INTERACTIVE RELATIONAL MATRIX</div>
      <h2 className="section-title">
        Technical <em>Stack</em>
      </h2>
      <p className="lead">
        Hover or click any skill token to highlight which of Prakhar&apos;s 7 shipped systems or industry projects use it.
      </p>

      {activeSkill && (
        <div className="lg-panel" style={{ marginTop: "1.25rem", borderColor: "var(--accent)" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            <div>
              <span className="mono" style={{ fontSize: "0.71rem", color: "var(--accent)" }}>
                &quot;{activeSkill.toUpperCase()}&quot; USED IN:
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginTop: "0.5rem" }}>
                {matchedProjects.length > 0 ? (
                  matchedProjects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="glass-btn"
                      onClick={() => onOpenProject(p)}
                    >
                      {p.num} {p.name} →
                    </button>
                  ))
                ) : (
                  <span className="mono" style={{ fontSize: "0.73rem", color: "var(--muted)" }}>
                    Skillairo AI/ML Internship &amp; IIT Mandi Coursework
                  </span>
                )}
              </div>
            </div>
            <button type="button" className="glass-btn" onClick={() => setActiveSkill(null)}>
              CLEAR
            </button>
          </div>
        </div>
      )}

      <div className="matrix-grid">
        {TECH_DOMAINS.map((d) => (
          <div key={d.num} className="lg-panel">
            <div className="mono" style={{ fontSize: "0.67rem", color: "var(--gold)" }}>
              {d.num} / DOMAIN
            </div>
            <h3 className="serif" style={{ fontSize: "1.7rem", marginTop: "0.25rem" }}>
              {d.title}
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.42rem", marginTop: "0.9rem" }}>
              {d.skills.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`skill-btn${activeSkill === s ? " active" : ""}`}
                  onMouseEnter={() => setActiveSkill(s)}
                  onClick={() => setActiveSkill(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
