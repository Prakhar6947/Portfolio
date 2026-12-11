"use client";

import type { WaveMode } from "./BackgroundCanvas3D";

interface Props {
  waveMode: WaveMode;
  turbulence: number;
  elevation: number;
  onSetWaveMode: (mode: WaveMode) => void;
  onSetTurbulence: (v: number) => void;
  onSetElevation: (v: number) => void;
  onPulseWave: () => void;
  onExit: () => void;
}

export function InspectHud({
  waveMode,
  turbulence,
  elevation,
  onSetWaveMode,
  onSetTurbulence,
  onSetElevation,
  onPulseWave,
  onExit,
}: Props) {
  return (
    <div className="inspect-hud" id="inspect-hud">
      <div className="inspect-bar">
        <div className="mono" style={{ fontSize: "0.72rem", color: "var(--gold)" }}>
          KINETIC ORIGAMI WAVE FIELD // DRAG TO ORBIT · CLICK FOR SHOCKWAVE
        </div>
        <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="glass-btn"
            style={waveMode === "silk" ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}
            onClick={() => onSetWaveMode("silk")}
          >
            SILK WAVES
          </button>
          <button
            type="button"
            className="glass-btn"
            style={waveMode === "wire" ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}
            onClick={() => onSetWaveMode("wire")}
          >
            ORIGAMI WIRE
          </button>
          <button
            type="button"
            className="glass-btn"
            style={waveMode === "prism" ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}
            onClick={() => onSetWaveMode("prism")}
          >
            PRISM SHARDS
          </button>
          <button type="button" className="glass-btn" onClick={onPulseWave}>
            ⚡ PULSE WAVE
          </button>
          <button type="button" className="accent-pill" onClick={onExit}>
            [ EXIT · ESC ]
          </button>
        </div>
      </div>

      <div className="inspect-bar" style={{ maxWidth: 560, alignSelf: "center", gap: "1.25rem" }}>
        <label className="mono" style={{ fontSize: "0.65rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          TURBULENCE
          <input
            type="range"
            min={0.4}
            max={2.4}
            step={0.05}
            value={turbulence}
            onChange={(e) => onSetTurbulence(parseFloat(e.target.value))}
            style={{ accentColor: "var(--accent)" }}
          />
        </label>
        <label className="mono" style={{ fontSize: "0.65rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          ELEVATION
          <input
            type="range"
            min={0.5}
            max={2.2}
            step={0.05}
            value={elevation}
            onChange={(e) => onSetElevation(parseFloat(e.target.value))}
            style={{ accentColor: "var(--gold)" }}
          />
        </label>
      </div>
    </div>
  );
}
