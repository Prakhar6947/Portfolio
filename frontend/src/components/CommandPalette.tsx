"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PROJECTS, type ProjectItem } from "@/data/portfolio";

interface Props {
  open: boolean;
  onClose: () => void;
  onOpenProject: (project: ProjectItem) => void;
  onInspect3D: () => void;
  onOpenPandaChat: () => void;
  onOpenPandaCompose: () => void;
  onTriggerBamboo: () => void;
  onToggleTheme: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onOpenProject,
  onInspect3D,
  onOpenPandaChat,
  onOpenPandaCompose,
  onTriggerBamboo,
  onToggleTheme,
}: Props) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const commands = useMemo(() => {
    const scrollTo = (id: string) => () => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    };
    return [
      { l: "01 Atelier (Hero)", t: "CHAPTER", fn: scrollTo("atelier") },
      { l: "02 Selected Works (07)", t: "CHAPTER", fn: scrollTo("works") },
      { l: "03 Live Coding Telemetry", t: "CHAPTER", fn: scrollTo("telemetry") },
      { l: "04 Chronicle & Honors", t: "CHAPTER", fn: scrollTo("chronicle") },
      { l: "05 Technical Stack", t: "CHAPTER", fn: scrollTo("stack") },
      { l: "06 Contact & Dossier", t: "CHAPTER", fn: scrollTo("contact") },
      ...PROJECTS.map((p) => ({
        l: `${p.num} ${p.name} — ${p.subtitle}`,
        t: "PROJECT",
        fn: () => onOpenProject(p),
      })),
      { l: "Inspect 3D Kinetic Origami Wave Field", t: "3D MODE", fn: onInspect3D },
      { l: "Talk to Prakhar AI Panda", t: "AI PANDA", fn: onOpenPandaChat },
      { l: "Feed / Play Bamboo with Panda", t: "BAMBOO 🎋", fn: onTriggerBamboo },
      { l: "Message Prakhar (AI-Assisted)", t: "CONTACT", fn: onOpenPandaCompose },
      { l: "Switch Theme (Aizome Sumi / Urushi Nocturne)", t: "THEME", fn: onToggleTheme },
    ];
  }, [
    onInspect3D,
    onOpenPandaChat,
    onOpenPandaCompose,
    onOpenProject,
    onToggleTheme,
    onTriggerBamboo,
  ]);

  const filtered = commands.filter((c) => c.l.toLowerCase().includes(query.toLowerCase()));

  return (
    <div
      className={`cmd-backdrop${open ? " open" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cmd-box">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "0.9rem 1.1rem",
            borderBottom: "1px solid var(--glass-border)",
            gap: "0.7rem",
          }}
        >
          <span className="mono" style={{ color: "var(--accent)", fontSize: "0.78rem" }}>
            ⌘K
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to chapter, project, 3D inspect, or Panda AI..."
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              fontSize: "0.95rem",
            }}
          />
          <button
            type="button"
            className="mono"
            style={{ fontSize: "0.68rem", color: "var(--muted)" }}
            onClick={onClose}
          >
            ESC
          </button>
        </div>

        <div style={{ maxHeight: 340, overflowY: "auto", padding: "0.5rem" }}>
          {filtered.map((c) => (
            <button
              key={c.l}
              type="button"
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                padding: "0.65rem 0.85rem",
                borderRadius: 10,
                textAlign: "left",
                fontSize: "0.88rem",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var(--accent-soft)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
              onClick={() => {
                onClose();
                c.fn();
              }}
            >
              <span>{c.l}</span>
              <span className="mono" style={{ fontSize: "0.66rem", color: "var(--gold)" }}>
                {c.t}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
