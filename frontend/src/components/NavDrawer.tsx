"use client";

interface Props {
  open: boolean;
  onClose: () => void;
  onToggleTheme: () => void;
  onInspect3D: () => void;
  onOpenCompose: () => void;
}

const LINKS = [
  { href: "#atelier", num: "01", label: "Atelier", jp: "序" },
  { href: "#works", num: "02", label: "Selected Works (07)", jp: "作" },
  { href: "#telemetry", num: "03", label: "Live Telemetry", jp: "測" },
  { href: "#chronicle", num: "04", label: "Chronicle & Honors", jp: "歴" },
  { href: "#stack", num: "05", label: "Technical Stack", jp: "技" },
  { href: "#contact", num: "06", label: "Contact & Dossier", jp: "縁" },
];

export function NavDrawer({
  open,
  onClose,
  onToggleTheme,
  onInspect3D,
  onOpenCompose,
}: Props) {
  return (
    <div className={`nav-drawer${open ? " open" : ""}`} role="dialog" aria-modal="true">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingBottom: "1.25rem",
          borderBottom: "1px solid var(--glass-border)",
        }}
      >
        <span className="brand-seal">
          <span className="hanko">修</span>
          <span>PRAKHAR GUPTA // INDEX</span>
        </span>
        <button type="button" className="glass-btn" onClick={onClose}>
          [ CLOSE × ]
        </button>
      </div>

      <div style={{ margin: "auto 0", padding: "1.5rem 0" }}>
        {LINKS.map((item) => (
          <a key={item.href} href={item.href} className="drawer-link" onClick={onClose}>
            <span className="mono" style={{ color: "var(--accent)" }}>
              {item.num}
            </span>
            <span className="serif" style={{ fontSize: "2.4rem" }}>
              {item.label}
            </span>
            <span className="mono" style={{ fontSize: "0.72rem", color: "var(--gold)" }}>
              {item.jp}
            </span>
          </a>
        ))}
      </div>

      <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
        <button type="button" className="glass-btn" onClick={onToggleTheme}>
          SWITCH THEME (藍墨 / 漆黒)
        </button>
        <button
          type="button"
          className="glass-btn"
          onClick={() => {
            onClose();
            onInspect3D();
          }}
        >
          [ INSPECT 3D ]
        </button>
        <button
          type="button"
          className="accent-pill"
          onClick={() => {
            onClose();
            onOpenCompose();
          }}
        >
          ✉ MESSAGE PRAKHAR
        </button>
      </div>
    </div>
  );
}
