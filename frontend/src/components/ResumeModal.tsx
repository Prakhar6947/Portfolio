"use client";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: Props) {
  return (
    <div
      className={`resume-backdrop${open ? " open" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="resume-sheet">
        <div
          className="no-print"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1.25rem",
            paddingBottom: "0.85rem",
            borderBottom: "1px solid #ddd",
          }}
        >
          <span className="mono" style={{ fontSize: "0.72rem", color: "#555" }}>
            EXECUTIVE RESUME DOSSIER
          </span>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn-primary"
              style={{
                background: "#141413",
                color: "#fff",
                borderColor: "#141413",
                padding: "0.45rem 0.9rem",
              }}
              onClick={() => window.print()}
            >
              Print / Save PDF
            </button>
            <button
              type="button"
              className="glass-btn"
              style={{ color: "#141413", borderColor: "#ccc", background: "#fff" }}
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>

        <div style={{ textAlign: "center", borderBottom: "1.5px solid #141413", paddingBottom: "0.8rem" }}>
          <h2 className="serif" style={{ fontSize: "2.4rem", lineHeight: 1 }}>
            Prakhar Gupta
          </h2>
          <div className="mono" style={{ fontSize: "0.72rem", color: "#555", marginTop: "0.4rem" }}>
            +91 8305930456 · prakhargupta6947@gmail.com · github.com/Prakhar6947 · IIT Mandi (B.Tech ME &apos;28)
          </div>
        </div>

        <div style={{ marginTop: "1rem", fontSize: "0.86rem", lineHeight: 1.55 }}>
          <p>
            <strong>Summary:</strong> Third-year IIT Mandi B.Tech Mechanical Engineering student building full-stack, deterministic AI/LLM, and robotics-to-diffusion products in Python, TypeScript/React, and Docker on Linux. Fluent in English; aiming for Summer 2027 internships and a tech career in Japan.
          </p>
          <p style={{ marginTop: "0.75rem" }}>
            <strong>Experience — Skillairo (AI/ML Intern, Jul–Sep 2025):</strong> Supervised ML pipelines (Scikit-learn, LightGBM, RF, SVM) across 10,000+ records with 40+ features (+10.4% OOF ROC-AUC, &lt;5.5% train-val gap); automated SQL/Pandas 5-fold stratified CV &amp; GridSearchCV; NLP retrieval &amp; SHAP dashboards.
          </p>
          <p style={{ marginTop: "0.75rem" }}>
            <strong>Selected Projects:</strong> ClaimGuard (Next.js 15, FastAPI, Postgres 16, Gemini, ReportLab) · Agentic Workflow Engine (LangGraph, APScheduler, AST evaluator, 152 links) · SwasthiQ Clinic Agent (Gemini 3.8-Flash, 6 guarded tools, 60 tests) · EmoBot (MTCNN, PyTorch 1D-CNN, ROS2 Humble, UE5) · Autonomous Research Agent (CRAG, Next.js 16, SSE) · EEG2Video (Stable Diffusion v1.5, DANA, 0.70 SSIM) · MedBrief AI (React 19, FastAPI, 10 SQL tables).
          </p>
          <p style={{ marginTop: "0.75rem" }}>
            <strong>Honors &amp; Education:</strong> Team Leader, AIFUL AIHack IIT Mandi 2026 (Rank 4 Strategy &amp; Rank 7 ML / 60+ teams; 0.7504 ROC-AUC, 3.8x lift) · Gold Medalist, Udankhatola Aeromodelling Utkarsh&apos;24 · KrackHack Finalist (50+ teams) · IIT Mandi CGPA 7.59/10.0, JEE Adv AIR 6947, JEE Mains AIR 8081 (99.5%).
          </p>
        </div>
      </div>
    </div>
  );
}
