"use client";

import type { TelemetrySnapshot } from "@/lib/api";

interface Props {
  telemetry: TelemetrySnapshot;
  onOpenPandaChat: () => void;
  onOpenPandaCompose: () => void;
  onOpenResume: () => void;
}

export function AtelierSection({
  telemetry,
  onOpenPandaChat,
  onOpenPandaCompose,
  onOpenResume,
}: Props) {
  const lp = telemetry.platforms.launchpad.solved;
  const gfg = telemetry.platforms.gfg.solved;
  const lc = telemetry.platforms.leetcode.solved;
  const cf = telemetry.platforms.codeforces.solved;
  const totalTxt = `${telemetry.summary.total_dsa_solved}${cf == null ? "+" : ""}`;
  const subTxt = `LP ${lp} · GfG ${gfg} · LC ${lc} · CF ${cf ?? "Live"}`;

  return (
    <section className="chapter hero-wrap" id="atelier">
      <div className="marginalia">零一 · 工房</div>
      <div className="lg-panel hero-card">
        <div className="eyebrow">
          <span className="pulse-dot" />
          <span>SUMMER 2027 INTERNSHIPS · JAPAN TECH CAREER · IIT MANDI &apos;28</span>
        </div>

        <div className="hero-name-row">
          <h1 className="hero-name">Prakhar Gupta</h1>
          <span className="hanko-large" title="Hanko Seal — 修 / PG">
            修 · PG
          </span>
        </div>

        <p className="lead">
          Third-year IIT Mandi Mechanical Engineering student building full-stack products, deterministic AI/LLM agents, and robotics-to-diffusion pipelines — crafting reliable systems with an artist&apos;s eye toward a tech career in Japan.
        </p>

        <div className="btn-row">
          <a href="#works" className="btn-primary">
            Explore 07 Works →
          </a>
          <button type="button" className="btn-secondary lg-interactive" onClick={onOpenPandaChat}>
            🐼 Talk to AI Panda
          </button>
          <button type="button" className="btn-secondary lg-interactive" onClick={onOpenPandaCompose}>
            ✉ Message Prakhar
          </button>
          <button type="button" className="btn-secondary lg-interactive" onClick={onOpenResume}>
            Resume Dossier
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <a href="#works" className="lg-panel kpi-card">
          <div className="kpi-val">07</div>
          <div style={{ fontWeight: 600, fontSize: "0.86rem", marginTop: "0.25rem" }}>
            Flagship Systems
          </div>
          <div className="mono" style={{ fontSize: "0.66rem", color: "var(--muted)", marginTop: "0.2rem" }}>
            Full-Stack · LangGraph · ROS2 · Diffusion
          </div>
        </a>

        <a href="#telemetry" className="lg-panel kpi-card">
          <div className="kpi-val">{totalTxt}</div>
          <div style={{ fontWeight: 600, fontSize: "0.86rem", marginTop: "0.25rem" }}>
            Verified DSA (5 Platforms)
          </div>
          <div className="mono" style={{ fontSize: "0.66rem", color: "var(--muted)", marginTop: "0.2rem" }}>
            {subTxt}
          </div>
        </a>

        <a href="#chronicle" className="lg-panel kpi-card">
          <div className="kpi-val">Rank 4 / 60+</div>
          <div style={{ fontWeight: 600, fontSize: "0.86rem", marginTop: "0.25rem" }}>
            AIFUL AIHack IIT Mandi
          </div>
          <div className="mono" style={{ fontSize: "0.66rem", color: "var(--muted)", marginTop: "0.2rem" }}>
            0.7504 ROC-AUC · 3.8x Default Lift
          </div>
        </a>

        <a href="#chronicle" className="lg-panel kpi-card">
          <div className="kpi-val">IIT Mandi &apos;28</div>
          <div style={{ fontWeight: 600, fontSize: "0.86rem", marginTop: "0.25rem" }}>
            B.Tech Mechanical Eng.
          </div>
          <div className="mono" style={{ fontSize: "0.66rem", color: "var(--muted)", marginTop: "0.2rem" }}>
            CGPA 7.59 · JEE Adv AIR 6947
          </div>
        </a>
      </div>
    </section>
  );
}
