"use client";

import { useMemo, useState } from "react";
import {
  ATLAS_SKILLS,
  createSeeded2026Calendar,
  type SkillLevel,
} from "@/data/portfolio";
import type { TelemetrySnapshot } from "@/lib/api";

type CalendarFilter = "all" | "gfg" | "lc" | "cf" | "lp" | "gh";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface Props {
  telemetry: TelemetrySnapshot;
  syncing: boolean;
  onSync: () => void;
}

export function TelemetrySection({ telemetry, syncing, onSync }: Props) {
  const [calFilter, setCalFilter] = useState<CalendarFilter>("all");
  const [atlasLevel, setAtlasLevel] = useState<"all" | SkillLevel>("all");
  const [selectedDay, setSelectedDay] = useState<{
    title: string;
    detail: string;
  }>({
    title: "HOVER OR CLICK ANY DAY IN 2026",
    detail:
      "GfG: 262 subs (Jan–Jul) · Launchpad: 42 active days · Live CF / LC / GitHub merged automatically",
  });

  const seededCal = useMemo(() => createSeeded2026Calendar(), []);

  const mergedCalendar = useMemo(() => {
    const lc: Record<string, number> = { ...(telemetry.platforms.leetcode.calendar_2026 || {}) };
    const cf: Record<string, number> = { ...(telemetry.platforms.codeforces.calendar_2026 || {}) };
    const gh: Record<string, number> = { ...(telemetry.platforms.github.calendar_2026 || {}) };

    Object.entries(telemetry.unified_calendar_2026 || {}).forEach(([day, row]) => {
      if (row.leetcode) lc[day] = Math.max(lc[day] || 0, row.leetcode);
      if (row.codeforces) cf[day] = Math.max(cf[day] || 0, row.codeforces);
      if (row.github) gh[day] = Math.max(gh[day] || 0, row.github);
    });

    return {
      gfg: seededCal.gfg,
      lp: seededCal.lp,
      lc,
      cf,
      gh,
    };
  }, [seededCal, telemetry]);

  const calendarStats = useMemo(() => {
    let totalSubs = 0;
    let activeDays = 0;
    let curStreak = 0;
    let maxStreak = 0;

    const monthsData = MONTHS.map((label, m) => {
      const daysInM = new Date(2026, m + 1, 0).getDate();
      const days = [];
      for (let d = 1; d <= daysInM; d++) {
        const key = `2026-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const cGfg = mergedCalendar.gfg[key] || 0;
        const cLc = mergedCalendar.lc[key] || 0;
        const cCf = mergedCalendar.cf[key] || 0;
        const cLp = mergedCalendar.lp[key] || 0;
        const cGh = mergedCalendar.gh[key] || 0;

        const val =
          calFilter === "all"
            ? cGfg + cLc + cCf + cLp + cGh
            : calFilter === "gfg"
            ? cGfg
            : calFilter === "lc"
            ? cLc
            : calFilter === "cf"
            ? cCf
            : calFilter === "lp"
            ? cLp
            : cGh;

        totalSubs += val;
        if (val > 0) {
          activeDays++;
          curStreak++;
          if (curStreak > maxStreak) maxStreak = curStreak;
        } else {
          curStreak = 0;
        }

        const lvl =
          val === 0 ? "" : val <= 2 ? "lvl-1" : val <= 4 ? "lvl-2" : val <= 7 ? "lvl-3" : "lvl-4";
        days.push({
          key,
          label: `${label} ${d}, 2026`,
          val,
          lvl,
          cGfg,
          cLc,
          cCf,
          cLp,
          cGh,
        });
      }
      return { label, days };
    });

    return { monthsData, totalSubs, activeDays, maxStreak };
  }, [calFilter, mergedCalendar]);

  const { launchpad, gfg, leetcode, codeforces, github } = telemetry.platforms;
  const cfLive = codeforces.source === "live_api";
  const lcLive = leetcode.source.startsWith("live");
  const ghLive = github.source === "live_api";

  const totalText = `${telemetry.summary.total_dsa_solved}${codeforces.solved == null ? "+" : ""}`;
  const breakdownText = `Launchpad: ${launchpad.solved} · GfG: ${gfg.solved} · LeetCode: ${leetcode.solved} · Codeforces: ${
    codeforces.solved ?? "Linked"
  }`;

  const syncLabel = telemetry.updated_at
    ? `${telemetry.backendOnline ? "FASTAPI" : "DIRECT"} SYNC · ${new Date(
        telemetry.updated_at
      ).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
    : "VERIFIED SNAPSHOT · SYNCING...";

  const filteredAtlas =
    atlasLevel === "all" ? ATLAS_SKILLS : ATLAS_SKILLS.filter((s) => s.l === atlasLevel);

  return (
    <section className="chapter" id="telemetry">
      <div className="marginalia">零三 · 計測</div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <div className="eyebrow">03 / LIVE MULTI-PLATFORM EXTRACTION &amp; 2026 UNIFIED HEATMAP</div>
          <h2 className="section-title">
            Coding <em>Telemetry</em>
          </h2>
        </div>
        <button type="button" className="btn-primary" onClick={onSync} disabled={syncing}>
          {syncing ? "↻ SYNCING..." : "↻ SYNC LIVE DATA"}
        </button>
      </div>

      <div className="telemetry-top">
        <div
          className="lg-panel"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
            <span className="mono" style={{ fontSize: "0.71rem", color: "var(--gold)" }}>
              VERIFIED PROBLEMS SOLVED ACROSS PLATFORMS
            </span>
            <span className="mono" style={{ fontSize: "0.67rem", color: "var(--muted)" }}>
              {syncLabel}
            </span>
          </div>
          <div className="giant-total">{totalText}</div>
          <div className="mono" style={{ fontSize: "0.74rem", color: "var(--muted)" }}>
            {breakdownText}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.42rem" }}>
            <span className="status-badge synced">● LAUNCHPAD VERIFIED</span>
            <span className="status-badge live">● GFG VERIFIED ({gfg.solved})</span>
            <span className={`status-badge ${lcLive ? "live" : "synced"}`}>
              ● {lcLive ? "LEETCODE LIVE" : "LEETCODE SNAPSHOT"}
            </span>
            <span className={`status-badge ${cfLive ? "live" : "synced"}`}>
              ● {cfLive ? "CODEFORCES LIVE" : "CODEFORCES BASELINE"}
            </span>
            <span className={`status-badge ${ghLive ? "live" : "synced"}`}>
              ● {ghLive ? "GITHUB LIVE" : "GITHUB SNAPSHOT"}
            </span>
          </div>
        </div>

        <div
          className="lg-panel"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="mono" style={{ fontSize: "0.71rem", color: "var(--accent)" }}>
              GITHUB // @{github.handle}
            </span>
            <a
              href={`https://github.com/${github.handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mono"
              style={{ fontSize: "0.7rem", color: "var(--muted)" }}
            >
              OPEN ↗
            </a>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.6rem" }}>
            <div>
              <div className="serif" style={{ fontSize: "2.1rem", lineHeight: 1 }}>
                {github.public_repos}
              </div>
              <div className="mono" style={{ fontSize: "0.62rem", color: "var(--muted)", marginTop: "0.2rem" }}>
                REPOS
              </div>
            </div>
            <div>
              <div className="serif" style={{ fontSize: "2.1rem", lineHeight: 1 }}>
                {github.total_stars}
              </div>
              <div className="mono" style={{ fontSize: "0.62rem", color: "var(--muted)", marginTop: "0.2rem" }}>
                STARS
              </div>
            </div>
            <div>
              <div className="serif" style={{ fontSize: "2.1rem", lineHeight: 1 }}>
                {github.followers}
              </div>
              <div className="mono" style={{ fontSize: "0.62rem", color: "var(--muted)", marginTop: "0.2rem" }}>
                FOLLOWERS
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.38rem" }}>
            {(github.languages?.length ? github.languages : ["Python", "TypeScript", "C++"]).map((lang) => (
              <span key={lang} className="chip">
                {lang}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="platform-grid">
        {/* GeeksforGeeks */}
        <div className="lg-panel">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span className="mono" style={{ fontSize: "0.68rem", color: "var(--gold)" }}>
              GEEKSFORGEEKS
            </span>
            <a
              href={`https://www.geeksforgeeks.org/profile/${gfg.handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mono"
              style={{ fontSize: "0.66rem", color: "var(--muted)" }}
            >
              ↗
            </a>
          </div>
          <div className="gfg-donut-row">
            <svg viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
              <circle
                cx="40"
                cy="40"
                r="30"
                fill="none"
                stroke="#a3e635"
                strokeWidth="8"
                strokeDasharray="16.4 172.1"
                strokeDashoffset="0"
                transform="rotate(-90 40 40)"
              />
              <circle
                cx="40"
                cy="40"
                r="30"
                fill="none"
                stroke="#4ade80"
                strokeWidth="8"
                strokeDasharray="50.3 138.2"
                strokeDashoffset="-16.4"
                transform="rotate(-90 40 40)"
              />
              <circle
                cx="40"
                cy="40"
                r="30"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="8"
                strokeDasharray="99.6 88.9"
                strokeDashoffset="-66.7"
                transform="rotate(-90 40 40)"
              />
              <circle
                cx="40"
                cy="40"
                r="30"
                fill="none"
                stroke="#ea4c3d"
                strokeWidth="8"
                strokeDasharray="22.2 166.3"
                strokeDashoffset="-166.3"
                transform="rotate(-90 40 40)"
              />
              <text
                x="40"
                y="44"
                fill="#F3F0EA"
                fontFamily="var(--font-serif), 'Instrument Serif', serif"
                fontSize="18"
                textAnchor="middle"
              >
                {gfg.solved}
              </text>
            </svg>
            <div className="mono" style={{ fontSize: "0.64rem", lineHeight: 1.55 }}>
              <div>
                Score: <strong style={{ color: "var(--gold)" }}>{gfg.coding_score}</strong>
              </div>
              <div style={{ color: "var(--muted)" }}>
                Basic {gfg.breakdown.basic} · Easy {gfg.breakdown.easy}
              </div>
              <div style={{ color: "var(--muted)" }}>
                Med {gfg.breakdown.medium} · Hard {gfg.breakdown.hard}
              </div>
              <div style={{ color: "var(--emerald)" }}>{gfg.submissions_2026} subs (2026)</div>
            </div>
          </div>
          <div
            className="mono"
            style={{
              fontSize: "0.62rem",
              color: "var(--muted)",
              marginTop: "0.65rem",
              paddingTop: "0.55rem",
              borderTop: "1px solid var(--glass-border)",
            }}
          >
            @{gfg.handle} · POTD: 0d · 1 Follower
          </div>
        </div>

        {/* NxtWave Launchpad */}
        <div className="lg-panel">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span className="mono" style={{ fontSize: "0.68rem", color: "var(--gold)" }}>
              NXTWAVE LAUNCHPAD
            </span>
            <a
              href="https://launchpad-portfolio.nxtwave.tech/prakhar"
              target="_blank"
              rel="noopener noreferrer"
              className="mono"
              style={{ fontSize: "0.66rem", color: "var(--muted)" }}
            >
              ↗
            </a>
          </div>
          <div className="serif" style={{ fontSize: "2.4rem", marginTop: "0.35rem" }}>
            {launchpad.solved}
          </div>
          <div className="mono" style={{ fontSize: "0.65rem", color: "var(--muted)" }}>
            19.4% of {launchpad.available.toLocaleString()} · {launchpad.active_days} Active Days
          </div>
          <div className="mono" style={{ fontSize: "0.68rem", marginTop: "0.75rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Easy</span>
              <span>{launchpad.breakdown.easy}/703</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: "19.8%" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.38rem" }}>
              <span>Medium</span>
              <span>{launchpad.breakdown.medium}/615</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: "20.2%" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.38rem" }}>
              <span>Hard</span>
              <span>{launchpad.breakdown.hard}/215</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: "15.8%" }} />
            </div>
          </div>
        </div>

        {/* LeetCode */}
        <div className="lg-panel">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span className="mono" style={{ fontSize: "0.68rem", color: "var(--gold)" }}>
              LEETCODE
            </span>
            <a
              href={`https://leetcode.com/u/${leetcode.handle}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="mono"
              style={{ fontSize: "0.66rem", color: "var(--muted)" }}
            >
              ↗
            </a>
          </div>
          <div className="serif" style={{ fontSize: "2.4rem", marginTop: "0.35rem" }}>
            {leetcode.solved}
          </div>
          <div className="mono" style={{ fontSize: "0.65rem", color: "var(--muted)" }}>
            @{leetcode.handle}
          </div>
          <div
            className="mono"
            style={{
              fontSize: "0.72rem",
              marginTop: "0.85rem",
              paddingTop: "0.7rem",
              borderTop: "1px solid var(--glass-border)",
            }}
          >
            <div>
              Rating: <strong>{leetcode.rating.toLocaleString()}</strong>
            </div>
            <div style={{ marginTop: "0.25rem" }}>
              Peak: <strong style={{ color: "var(--gold)" }}>{leetcode.peak_rating.toLocaleString()}</strong>
            </div>
            <div style={{ marginTop: "0.25rem", color: "var(--muted)" }}>
              {lcLive ? "GraphQL Synced" : "Verified Baseline"}
            </div>
          </div>
        </div>

        {/* Codeforces */}
        <div className="lg-panel">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span className="mono" style={{ fontSize: "0.68rem", color: "var(--gold)" }}>
              CODEFORCES
            </span>
            <a
              href={`https://codeforces.com/profile/${codeforces.handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mono"
              style={{ fontSize: "0.66rem", color: "var(--muted)" }}
            >
              ↗
            </a>
          </div>
          <div className="serif" style={{ fontSize: "2.4rem", marginTop: "0.35rem" }}>
            {codeforces.solved ?? "--"}
          </div>
          <div className="mono" style={{ fontSize: "0.65rem", color: "var(--muted)" }}>
            @{codeforces.handle}
          </div>
          <div
            className="mono"
            style={{
              fontSize: "0.72rem",
              marginTop: "0.85rem",
              paddingTop: "0.7rem",
              borderTop: "1px solid var(--glass-border)",
            }}
          >
            <div>
              Rating: <strong>{codeforces.rating || "Unrated"}</strong>
            </div>
            <div style={{ marginTop: "0.25rem" }}>
              Max: <strong style={{ color: "var(--gold)" }}>{codeforces.max_rating || "--"}</strong>
            </div>
            <div style={{ marginTop: "0.25rem", color: "var(--muted)" }}>
              Rank: {codeforces.rank || "--"}
            </div>
          </div>
        </div>
      </div>

      {/* Unified Combined Multi-Platform Coding Activity Calendar (2026) */}
      <div className="lg-panel" style={{ marginTop: "1.5rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: "0.85rem",
          }}
        >
          <div>
            <div className="eyebrow">UNIFIED 2026 ACTIVITY HEATMAP · ALL 5 PLATFORMS</div>
            <h3 className="serif" style={{ fontSize: "2rem", marginTop: "0.25rem" }}>
              Combined Coding Calendar (2026)
            </h3>
          </div>
          <div className="filter-bar" style={{ marginTop: 0 }}>
            {(
              [
                ["all", "ALL COMBINED"],
                ["gfg", "GEEKSFORGEEKS"],
                ["lc", "LEETCODE"],
                ["cf", "CODEFORCES"],
                ["lp", "LAUNCHPAD"],
                ["gh", "GITHUB"],
              ] as const
            ).map(([src, label]) => (
              <button
                key={src}
                type="button"
                className={`filter-btn${calFilter === src ? " active" : ""}`}
                onClick={() => setCalFilter(src)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="cal-summary-ribbon">
          <div className="metric-box">
            <div className="serif" style={{ fontSize: "1.75rem" }}>
              {totalText}
            </div>
            <div className="mono" style={{ fontSize: "0.62rem", color: "var(--muted)" }}>
              TOTAL SOLVED (5 SOURCES)
            </div>
          </div>
          <div className="metric-box">
            <div className="serif" style={{ fontSize: "1.75rem", color: "var(--emerald)" }}>
              {calendarStats.totalSubs}
            </div>
            <div className="mono" style={{ fontSize: "0.62rem", color: "var(--muted)" }}>
              2026 COMBINED ACTIONS
            </div>
          </div>
          <div className="metric-box">
            <div className="serif" style={{ fontSize: "1.75rem", color: "var(--gold)" }}>
              {calendarStats.activeDays}
            </div>
            <div className="mono" style={{ fontSize: "0.62rem", color: "var(--muted)" }}>
              ACTIVE DAYS IN 2026
            </div>
          </div>
          <div className="metric-box">
            <div className="serif" style={{ fontSize: "1.75rem", color: "var(--accent)" }}>
              {calendarStats.maxStreak}d
            </div>
            <div className="mono" style={{ fontSize: "0.62rem", color: "var(--muted)" }}>
              LONGEST UNIFIED STREAK
            </div>
          </div>
        </div>

        <div className="cal-scroll-wrap">
          <div className="cal-months-row">
            {calendarStats.monthsData.map((m) => (
              <div key={m.label} className="cal-month-col">
                <div className="cal-month-label">{m.label}</div>
                <div className="cal-month-grid">
                  {m.days.map((day) => {
                    const inspectDay = () =>
                      setSelectedDay({
                        title: `${day.label} · ${day.val} ACTION${day.val === 1 ? "" : "S"}`,
                        detail: `GfG: ${day.cGfg} · LeetCode: ${day.cLc} · Codeforces: ${day.cCf} · Launchpad: ${day.cLp} · GitHub: ${day.cGh}`,
                      });
                    return (
                      <div
                        key={day.key}
                        className={`cal-cell ${day.lvl}`}
                        onMouseEnter={inspectDay}
                        onClick={inspectDay}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cal-inspector">
          <span style={{ color: "var(--gold)" }}>{selectedDay.title}</span>
          <span style={{ color: "var(--muted)" }}>{selectedDay.detail}</span>
        </div>
      </div>

      {/* 44-Skill Algorithmic Mastery Atlas */}
      <div style={{ marginTop: "2.75rem" }}>
        <div className="eyebrow">44-SKILL ALGORITHMIC MASTERY ATLAS (LAUNCHPAD VERIFIED)</div>
        <div className="filter-bar">
          <button
            type="button"
            className={`filter-btn${atlasLevel === "all" ? " active" : ""}`}
            onClick={() => setAtlasLevel("all")}
          >
            ALL (44)
          </button>
          <button
            type="button"
            className={`filter-btn${atlasLevel === "advanced" ? " active" : ""}`}
            onClick={() => setAtlasLevel("advanced")}
          >
            ADVANCED (15)
          </button>
          <button
            type="button"
            className={`filter-btn${atlasLevel === "intermediate" ? " active" : ""}`}
            onClick={() => setAtlasLevel("intermediate")}
          >
            INTERMEDIATE (15)
          </button>
          <button
            type="button"
            className={`filter-btn${atlasLevel === "beginner" ? " active" : ""}`}
            onClick={() => setAtlasLevel("beginner")}
          >
            BEGINNER (14)
          </button>
        </div>
        <div className="atlas-grid">
          {filteredAtlas.map((s) => {
            const pct = Math.max(6, Math.round((s.c / 87) * 100));
            return (
              <div key={s.n} className="atlas-card">
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem" }}>
                  <span>{s.n}</span>
                  <span className="mono" style={{ color: "var(--accent)", fontSize: "0.72rem" }}>
                    {s.c}
                  </span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
