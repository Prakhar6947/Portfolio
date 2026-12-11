"use client";

const MONO = "var(--font-mono), 'JetBrains Mono', monospace";

export function ProjectDiagram({ projectId }: { projectId: string }) {
  switch (projectId) {
    case "claimguard":
      return (
        <svg viewBox="0 0 600 155" fill="none" style={{ fontFamily: MONO }}>
          <rect x="14" y="46" width="118" height="62" rx="8" stroke="#F3F0EA" />
          <text x="73" y="74" fill="#F3F0EA" fontFamily={MONO} fontSize="9" textAnchor="middle">
            NEXT.JS 15
          </text>
          <text x="73" y="90" fill="#A1AAB8" fontFamily={MONO} fontSize="7.5" textAnchor="middle">
            KANBAN + SLA
          </text>
          <line x1="132" y1="77" x2="186" y2="77" stroke="#EA4C3D" strokeWidth="1.5" className="signal-line" />
          <rect x="186" y="30" width="152" height="94" rx="8" stroke="#EA4C3D" strokeWidth="1.4" />
          <text x="262" y="62" fill="#F3F0EA" fontFamily={MONO} fontSize="9" textAnchor="middle">
            FASTAPI GATEKEEPER
          </text>
          <text x="262" y="80" fill="#DDB66B" fontFamily={MONO} fontSize="8" textAnchor="middle">
            3-TIER RULE ENGINE
          </text>
          <text x="262" y="98" fill="#EA4C3D" fontFamily={MONO} fontSize="8" textAnchor="middle">
            HTTP 422 / RBAC 403
          </text>
          <line x1="338" y1="56" x2="396" y2="36" stroke="#DDB66B" className="signal-line" />
          <line x1="338" y1="98" x2="396" y2="118" stroke="#DDB66B" className="signal-line" />
          <rect x="396" y="12" width="188" height="48" rx="8" stroke="#F3F0EA" />
          <text x="490" y="34" fill="#F3F0EA" fontFamily={MONO} fontSize="8.5" textAnchor="middle">
            GEMINI + QUARANTINE
          </text>
          <text x="490" y="48" fill="#A1AAB8" fontFamily={MONO} fontSize="7.5" textAnchor="middle">
            CONF ≥ 0.75 + FALLBACK
          </text>
          <rect x="396" y="94" width="188" height="48" rx="8" stroke="#F3F0EA" />
          <text x="490" y="116" fill="#F3F0EA" fontFamily={MONO} fontSize="8.5" textAnchor="middle">
            POSTGRES 16 + PDF
          </text>
          <text x="490" y="130" fill="#A1AAB8" fontFamily={MONO} fontSize="7.5" textAnchor="middle">
            11 TABLES · REPORTLAB
          </text>
        </svg>
      );

    case "workflow":
      return (
        <svg viewBox="0 0 600 155" fill="none">
          <circle cx="56" cy="78" r="24" stroke="#F3F0EA" />
          <text x="56" y="81" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            PROMPT
          </text>
          <line x1="80" y1="78" x2="142" y2="78" stroke="#EA4C3D" strokeWidth="1.5" className="signal-line" />
          <circle cx="172" cy="78" r="30" stroke="#EA4C3D" strokeWidth="1.4" />
          <text x="172" y="75" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            LANGGRAPH
          </text>
          <text x="172" y="88" fill="#DDB66B" fontFamily={MONO} fontSize="7" textAnchor="middle">
            AST PLANNER
          </text>
          <line x1="200" y1="66" x2="278" y2="36" stroke="#DDB66B" className="signal-line" />
          <line x1="200" y1="90" x2="278" y2="120" stroke="#DDB66B" className="signal-line" />
          <rect x="278" y="16" width="124" height="40" rx="8" stroke="#F3F0EA" />
          <text x="340" y="39" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            DAG EXECUTOR
          </text>
          <rect x="278" y="100" width="124" height="40" rx="8" stroke="#F3F0EA" />
          <text x="340" y="123" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            APSCHEDULER
          </text>
          <line x1="402" y1="36" x2="458" y2="66" stroke="#EA4C3D" className="signal-line" />
          <line x1="402" y1="120" x2="458" y2="90" stroke="#EA4C3D" className="signal-line" />
          <rect x="458" y="44" width="126" height="68" rx="8" stroke="#F3F0EA" />
          <text x="521" y="74" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            5 PLUGINS
          </text>
          <text x="521" y="90" fill="#EA4C3D" fontFamily={MONO} fontSize="8" textAnchor="middle">
            152 LINKS · JIRA
          </text>
        </svg>
      );

    case "swasthiq":
      return (
        <svg viewBox="0 0 600 155" fill="none">
          <rect x="14" y="46" width="120" height="62" rx="8" stroke="#F3F0EA" />
          <text x="74" y="72" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            HI / EN / HINGLISH
          </text>
          <text x="74" y="88" fill="#A1AAB8" fontFamily={MONO} fontSize="7.5" textAnchor="middle">
            POST /agent/run
          </text>
          <line x1="134" y1="77" x2="188" y2="77" stroke="#EA4C3D" strokeWidth="1.5" className="signal-line" />
          <rect x="188" y="34" width="138" height="86" rx="8" stroke="#EA4C3D" strokeWidth="1.4" />
          <text x="257" y="66" fill="#F3F0EA" fontFamily={MONO} fontSize="8.5" textAnchor="middle">
            SAFETY TRIAGE
          </text>
          <text x="257" y="82" fill="#EA4C3D" fontFamily={MONO} fontSize="8" textAnchor="middle">
            CIRCUIT BREAKER
          </text>
          <text x="257" y="98" fill="#A1AAB8" fontFamily={MONO} fontSize="7" textAnchor="middle">
            INJECTION DEFENSE
          </text>
          <line x1="326" y1="77" x2="380" y2="77" stroke="#DDB66B" className="signal-line" />
          <rect x="380" y="30" width="204" height="94" rx="8" stroke="#F3F0EA" />
          <text x="482" y="62" fill="#F3F0EA" fontFamily={MONO} fontSize="8.5" textAnchor="middle">
            6 GUARDED TOOLS
          </text>
          <text x="482" y="80" fill="#A1AAB8" fontFamily={MONO} fontSize="7.5" textAnchor="middle">
            ATOMIC DEEP-COPY TXN
          </text>
          <text x="482" y="98" fill="#DDB66B" fontFamily={MONO} fontSize="7.5" textAnchor="middle">
            GUARDIAN + DATE LOCK
          </text>
        </svg>
      );

    case "emobot":
      return (
        <svg viewBox="0 0 600 155" fill="none">
          <rect x="14" y="16" width="132" height="46" rx="8" stroke="#F3F0EA" />
          <text x="80" y="38" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            MTCNN VISION
          </text>
          <text x="80" y="52" fill="#A1AAB8" fontFamily={MONO} fontSize="7" textAnchor="middle">
            800ms · 70%
          </text>
          <rect x="14" y="94" width="132" height="46" rx="8" stroke="#F3F0EA" />
          <text x="80" y="116" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            PYTORCH 1D-CNN
          </text>
          <text x="80" y="130" fill="#A1AAB8" fontFamily={MONO} fontSize="7" textAnchor="middle">
            40 MFCC · 30%
          </text>
          <line x1="146" y1="39" x2="216" y2="72" stroke="#EA4C3D" className="signal-line" />
          <line x1="146" y1="117" x2="216" y2="84" stroke="#EA4C3D" className="signal-line" />
          <rect x="216" y="42" width="144" height="72" rx="8" stroke="#EA4C3D" strokeWidth="1.4" />
          <text x="288" y="74" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            FUSION + CHROMADB
          </text>
          <text x="288" y="90" fill="#DDB66B" fontFamily={MONO} fontSize="7" textAnchor="middle">
            20s COOLDOWN
          </text>
          <line x1="360" y1="78" x2="424" y2="78" stroke="#DDB66B" className="signal-line" />
          <rect x="424" y="36" width="160" height="84" rx="8" stroke="#F3F0EA" />
          <text x="504" y="66" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            WSL2 → ROS2 HUMBLE
          </text>
          <text x="504" y="82" fill="#EA4C3D" fontFamily={MONO} fontSize="8" textAnchor="middle">
            UNREAL ENGINE 5
          </text>
          <text x="504" y="98" fill="#A1AAB8" fontFamily={MONO} fontSize="7" textAnchor="middle">
            0.5s POLL · 8 EMOTIONS
          </text>
        </svg>
      );

    case "crag":
      return (
        <svg viewBox="0 0 600 155" fill="none">
          <rect x="14" y="52" width="96" height="50" rx="8" stroke="#F3F0EA" />
          <text x="62" y="80" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            ROUTER
          </text>
          <line x1="110" y1="77" x2="166" y2="77" stroke="#DDB66B" className="signal-line" />
          <rect x="166" y="52" width="108" height="50" rx="8" stroke="#F3F0EA" />
          <text x="220" y="80" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            RETRIEVER
          </text>
          <line x1="274" y1="77" x2="330" y2="77" stroke="#EA4C3D" strokeWidth="1.4" className="signal-line" />
          <rect x="330" y="46" width="114" height="62" rx="8" stroke="#EA4C3D" strokeWidth="1.4" />
          <text x="387" y="74" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            CRITIC NODE
          </text>
          <text x="387" y="88" fill="#EA4C3D" fontFamily={MONO} fontSize="7" textAnchor="middle">
            LLM-AS-A-JUDGE
          </text>
          <path d="M 387 108 L 387 140 L 220 140 L 220 102" stroke="#DDB66B" strokeDasharray="4 4" fill="none" />
          <text x="304" y="134" fill="#DDB66B" fontFamily={MONO} fontSize="7" textAnchor="middle">
            WEB FALLBACK (NO)
          </text>
          <line x1="444" y1="77" x2="492" y2="77" stroke="#DDB66B" className="signal-line" />
          <rect x="492" y="52" width="92" height="50" rx="8" stroke="#F3F0EA" />
          <text x="538" y="80" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            SYNTHESIS
          </text>
        </svg>
      );

    case "eeg2video":
      return (
        <svg viewBox="0 0 600 155" fill="none">
          <rect x="12" y="46" width="112" height="62" rx="8" stroke="#F3F0EA" />
          <text x="68" y="72" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            62-CH EEG
          </text>
          <text x="68" y="88" fill="#A1AAB8" fontFamily={MONO} fontSize="7" textAnchor="middle">
            STFT (62×51×9)
          </text>
          <line x1="124" y1="77" x2="172" y2="77" stroke="#EA4C3D" className="signal-line" />
          <rect x="172" y="18" width="136" height="46" rx="8" stroke="#F3F0EA" />
          <text x="240" y="40" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            CLIP ALIGNMENT
          </text>
          <text x="240" y="54" fill="#A1AAB8" fontFamily={MONO} fontSize="7" textAnchor="middle">
            77 × 768 CONTEXT
          </text>
          <rect x="172" y="90" width="136" height="46" rx="8" stroke="#F3F0EA" />
          <text x="240" y="112" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            VIT + DANA
          </text>
          <text x="240" y="126" fill="#DDB66B" fontFamily={MONO} fontSize="7" textAnchor="middle">
            β_fast 0.85 / 0.35
          </text>
          <line x1="308" y1="41" x2="364" y2="70" stroke="#EA4C3D" className="signal-line" />
          <line x1="308" y1="113" x2="364" y2="84" stroke="#EA4C3D" className="signal-line" />
          <rect x="364" y="40" width="110" height="74" rx="8" stroke="#EA4C3D" strokeWidth="1.4" />
          <text x="419" y="74" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            SD v1.5 UNET
          </text>
          <text x="419" y="90" fill="#A1AAB8" fontFamily={MONO} fontSize="7" textAnchor="middle">
            DDIM + VAE
          </text>
          <line x1="474" y1="77" x2="510" y2="77" stroke="#DDB66B" className="signal-line" />
          <rect x="510" y="50" width="76" height="54" rx="8" stroke="#F3F0EA" />
          <text x="548" y="74" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            6 FRAMES
          </text>
          <text x="548" y="88" fill="#EA4C3D" fontFamily={MONO} fontSize="7" textAnchor="middle">
            3 FPS
          </text>
        </svg>
      );

    case "medbrief":
    default:
      return (
        <svg viewBox="0 0 600 155" fill="none">
          <rect x="14" y="46" width="124" height="62" rx="8" stroke="#F3F0EA" />
          <text x="76" y="72" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            REACT 19 PORTAL
          </text>
          <text x="76" y="88" fill="#A1AAB8" fontFamily={MONO} fontSize="7" textAnchor="middle">
            PATIENT / DOCTOR
          </text>
          <line x1="138" y1="77" x2="194" y2="77" stroke="#EA4C3D" className="signal-line" />
          <rect x="194" y="34" width="144" height="86" rx="8" stroke="#EA4C3D" strokeWidth="1.4" />
          <text x="266" y="66" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            FASTAPI + JWT
          </text>
          <text x="266" y="82" fill="#A1AAB8" fontFamily={MONO} fontSize="7" textAnchor="middle">
            BCRYPT · AUDIT LOGS
          </text>
          <text x="266" y="98" fill="#DDB66B" fontFamily={MONO} fontSize="7" textAnchor="middle">
            10MB PDF PARSER
          </text>
          <line x1="338" y1="56" x2="402" y2="38" stroke="#DDB66B" className="signal-line" />
          <line x1="338" y1="98" x2="402" y2="116" stroke="#DDB66B" className="signal-line" />
          <rect x="402" y="14" width="180" height="46" rx="8" stroke="#F3F0EA" />
          <text x="492" y="40" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            GEMINI AI ANALYSIS
          </text>
          <rect x="402" y="94" width="180" height="46" rx="8" stroke="#F3F0EA" />
          <text x="492" y="120" fill="#F3F0EA" fontFamily={MONO} fontSize="8" textAnchor="middle">
            10-TABLE SQLALCHEMY
          </text>
        </svg>
      );
  }
}
