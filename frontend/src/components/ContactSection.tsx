"use client";

import { EXTERNAL_PROFILES } from "@/data/portfolio";

interface Props {
  onCopy: (text: string, message: string) => void;
  onOpenCompose: () => void;
  onOpenResume: () => void;
}

export function ContactSection({ onCopy, onOpenCompose, onOpenResume }: Props) {
  return (
    <section className="chapter" id="contact" style={{ paddingBottom: "6rem" }}>
      <div className="marginalia">零六 · 連絡</div>
      <div className="eyebrow">
        <span className="pulse-dot" />
        <span>06 / DIRECT DISPATCH · SUMMER 2027 &amp; JAPAN TECH ROLES</span>
      </div>
      <h2 className="section-title">
        Let&apos;s build something <em>remarkable.</em>
      </h2>

      <div className="contact-grid">
        <div className="lg-panel" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div
            style={{
              cursor: "pointer",
              paddingBottom: "0.85rem",
              borderBottom: "1px solid var(--glass-border)",
            }}
            onClick={() => onCopy("prakhargupta6947@gmail.com", "EMAIL COPIED TO CLIPBOARD")}
          >
            <div className="mono" style={{ fontSize: "0.67rem", color: "var(--gold)" }}>
              EMAIL · CLICK TO COPY
            </div>
            <div
              className="serif"
              style={{
                fontSize: "clamp(1.5rem, 2.4vw, 2rem)",
                marginTop: "0.2rem",
                wordBreak: "break-all",
              }}
            >
              prakhargupta6947@gmail.com
            </div>
          </div>

          <div
            style={{
              cursor: "pointer",
              paddingBottom: "0.85rem",
              borderBottom: "1px solid var(--glass-border)",
            }}
            onClick={() => onCopy("+91 8305930456", "PHONE NUMBER COPIED")}
          >
            <div className="mono" style={{ fontSize: "0.67rem", color: "var(--gold)" }}>
              PHONE / WHATSAPP · CLICK TO COPY
            </div>
            <div className="serif" style={{ fontSize: "1.75rem", marginTop: "0.2rem" }}>
              +91 8305930456
            </div>
          </div>

          <div className="btn-row" style={{ marginTop: "0.2rem" }}>
            <button type="button" className="btn-primary" onClick={onOpenCompose}>
              ✉ Message Prakhar (AI-Assisted)
            </button>
            <button type="button" className="btn-secondary" onClick={onOpenResume}>
              Print Resume Dossier
            </button>
          </div>
        </div>

        <div className="lg-panel">
          <div className="mono" style={{ fontSize: "0.7rem", color: "var(--gold)", marginBottom: "0.7rem" }}>
            VERIFIED EXTERNAL PROFILES
          </div>
          {EXTERNAL_PROFILES.map((item) => (
            <a
              key={item.href}
              className="ext-link"
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{item.label}</span>
              <span>↗</span>
            </a>
          ))}
        </div>
      </div>

      <footer
        style={{
          marginTop: "3.5rem",
          paddingTop: "1.25rem",
          borderTop: "1px solid var(--glass-border)",
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
        className="mono"
      >
        <span style={{ fontSize: "0.68rem", color: "var(--muted)" }}>
          PRAKHAR GUPTA · IIT MANDI · MANDI, IN ↔ TOKYO, JP
        </span>
        <span style={{ fontSize: "0.68rem", color: "var(--muted)" }}>
          NEXT.JS + FASTAPI · APPLE LIQUID GLASS · AIZOME SUMI ATELIER · 2026
        </span>
      </footer>
    </section>
  );
}
