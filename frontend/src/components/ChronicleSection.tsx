"use client";

export function ChronicleSection() {
  return (
    <section className="chapter" id="chronicle">
      <div className="marginalia">零四 · 経歴</div>
      <div className="eyebrow">04 / EXPERIENCE, HONORS &amp; EDUCATION</div>
      <h2 className="section-title">
        Chronicle &amp; <em>Honors</em>
      </h2>

      <div className="lg-panel" style={{ marginTop: "1.75rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: "0.71rem", color: "var(--accent)" }}>
              INDUSTRY EXPERIENCE
            </div>
            <h3 className="serif" style={{ fontSize: "2.2rem", marginTop: "0.25rem" }}>
              AI / ML Intern — Skillairo
            </h3>
            <div className="mono" style={{ fontSize: "0.73rem", color: "var(--gold)", marginTop: "0.25rem" }}>
              REMOTE, INDIA · JUL 2025 – SEP 2025
            </div>
          </div>
          <span className="chip">SUPERVISED ML · NLP · SHAP</span>
        </div>

        <div className="metrics-4" style={{ marginTop: "1.35rem" }}>
          <div className="metric-box">
            <div className="serif" style={{ fontSize: "1.75rem" }}>
              10,000+
            </div>
            <div className="mono" style={{ fontSize: "0.64rem", color: "var(--muted)" }}>
              RECORDS
            </div>
          </div>
          <div className="metric-box">
            <div className="serif" style={{ fontSize: "1.75rem" }}>
              40+
            </div>
            <div className="mono" style={{ fontSize: "0.64rem", color: "var(--muted)" }}>
              FEATURES
            </div>
          </div>
          <div className="metric-box">
            <div className="serif" style={{ fontSize: "1.75rem", color: "var(--accent)" }}>
              +10.4%
            </div>
            <div className="mono" style={{ fontSize: "0.64rem", color: "var(--muted)" }}>
              OOF ROC-AUC
            </div>
          </div>
          <div className="metric-box">
            <div className="serif" style={{ fontSize: "1.75rem" }}>
              &lt;5.5%
            </div>
            <div className="mono" style={{ fontSize: "0.64rem", color: "var(--muted)" }}>
              TRAIN-VAL GAP
            </div>
          </div>
        </div>

        <ul className="editorial-bullets" style={{ marginTop: "1.35rem" }}>
          <li>
            Engineered end-to-end supervised ML pipelines in Python (Scikit-learn, LightGBM, Random Forest, SVM) across 10,000+ records, authoring 40+ behavioral and statistical ratio features lifting out-of-fold ROC-AUC by +10.4%.
          </li>
          <li>
            Built automated SQL and Pandas pipelines with 5-fold stratified cross-validation and GridSearchCV, eliminating target leakage and holding the train-validation gap below 5.5%.
          </li>
          <li>
            Prototyped unstructured text NLP retrieval modules and SHAP explainability KPI dashboards in an agile environment with code reviews and unit testing.
          </li>
        </ul>
      </div>

      <div className="honors-grid">
        <div className="lg-panel">
          <div className="mono" style={{ fontSize: "0.67rem", color: "var(--gold)" }}>
            TEAM LEADER · 2026
          </div>
          <h3 className="serif" style={{ fontSize: "1.75rem", marginTop: "0.35rem" }}>
            AIFUL AIHack IIT Mandi
          </h3>
          <div className="mono" style={{ fontSize: "0.69rem", color: "var(--accent)", marginTop: "0.3rem" }}>
            RANK 4 STRATEGY · RANK 7 ML (60+ TEAMS)
          </div>
          <p style={{ fontSize: "0.89rem", color: "var(--muted)", marginTop: "0.7rem" }}>
            CatBoost &amp; LightGBM ensemble across 93,987 loan accounts (144 features) achieving 0.7504 ROC-AUC (0.501 Gini), capturing 52.2% of defaults in the top 20% risk decile (3.8x lift).
          </p>
        </div>

        <div className="lg-panel">
          <div className="mono" style={{ fontSize: "0.67rem", color: "var(--gold)" }}>
            GOLD MEDALIST · UTKARSH &apos;24
          </div>
          <h3 className="serif" style={{ fontSize: "1.75rem", marginTop: "0.35rem" }}>
            Udankhatola Aeromodelling
          </h3>
          <div className="mono" style={{ fontSize: "0.69rem", color: "var(--accent)", marginTop: "0.3rem" }}>
            1ST PLACE IN COLLEGE
          </div>
          <p style={{ fontSize: "0.89rem", color: "var(--muted)", marginTop: "0.7rem" }}>
            Executed aerodynamic stability modeling, center-of-pressure calibration, and trajectory simulations for an experimental rocket.
          </p>
        </div>

        <div className="lg-panel">
          <div className="mono" style={{ fontSize: "0.67rem", color: "var(--gold)" }}>
            FINALIST · TOP OF 50+ TEAMS
          </div>
          <h3 className="serif" style={{ fontSize: "1.75rem", marginTop: "0.35rem" }}>
            KrackHack Hackathon
          </h3>
          <div className="mono" style={{ fontSize: "0.69rem", color: "var(--accent)", marginTop: "0.3rem" }}>
            FAULT-TOLERANT BACKEND
          </div>
          <p style={{ fontSize: "0.89rem", color: "var(--muted)", marginTop: "0.7rem" }}>
            Ranked among top engineering teams out of 50+ for architecting scalable, fault-tolerant backend infrastructure.
          </p>
        </div>
      </div>

      <div className="lg-panel" style={{ marginTop: "1.5rem" }}>
        <div className="mono" style={{ fontSize: "0.71rem", color: "var(--accent)" }}>
          ACADEMIC FOUNDATION
        </div>
        <h3 className="serif" style={{ fontSize: "2.1rem", marginTop: "0.25rem" }}>
          Indian Institute of Technology (IIT) Mandi
        </h3>
        <div className="mono" style={{ fontSize: "0.73rem", color: "var(--gold)", marginTop: "0.25rem" }}>
          B.TECH IN MECHANICAL ENGINEERING · AUG 2024 – MAY 2028
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "1rem" }}>
          <span className="chip">CGPA 7.59 / 10.0</span>
          <span className="chip">JEE Advanced AIR 6947</span>
          <span className="chip">JEE Mains AIR 8081 (99.5%)</span>
          <span className="chip">Class 12th: 92.2%</span>
          <span className="chip">Class 10th: 91.8%</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.42rem", marginTop: "0.8rem" }}>
          <span className="chip">Object-Oriented Programming</span>
          <span className="chip">Machine Learning</span>
          <span className="chip">Data Science</span>
          <span className="chip">Probability &amp; Statistics</span>
          <span className="chip">Linear Algebra</span>
          <span className="chip">Differential Equations</span>
        </div>
      </div>
    </section>
  );
}
