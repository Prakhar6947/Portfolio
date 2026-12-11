export interface TelemetrySnapshot {
  updated_at: string;
  cached: boolean;
  backendOnline: boolean;
  summary: {
    total_dsa_solved: number;
    total_2026_submissions: number;
    total_active_days: number;
  };
  platforms: {
    launchpad: {
      handle: string;
      solved: number;
      available: number;
      active_days: number;
      breakdown: { easy: number; medium: number; hard: number };
      source: string;
    };
    gfg: {
      handle: string;
      solved: number;
      coding_score: number;
      submissions_2026: number;
      breakdown: { school: number; basic: number; easy: number; medium: number; hard: number };
      source: string;
    };
    leetcode: {
      handle: string;
      solved: number;
      rating: number;
      peak_rating: number;
      breakdown?: { easy: number; medium: number; hard: number };
      source: string;
      calendar_2026?: Record<string, number>;
    };
    codeforces: {
      handle: string;
      solved: number | null;
      rating: number | string;
      max_rating: number | string;
      rank: string;
      source: string;
      calendar_2026?: Record<string, number>;
    };
    github: {
      handle: string;
      public_repos: number;
      followers: number;
      total_stars: number;
      languages?: string[];
      source: string;
      calendar_2026?: Record<string, number>;
    };
  };
  unified_calendar_2026: Record<
    string,
    { codeforces: number; leetcode: number; github: number; total: number }
  >;
}

export interface HealthResponse {
  status: string;
  service: string;
  gemini_configured: boolean;
  smtp_configured: boolean;
  webhook_configured: boolean;
  timestamp: string;
}

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

export interface ChatResponse {
  reply: string;
  provider: string;
}

export interface PolishResponse {
  polished: string;
  provider: string;
}

export interface ContactPayload {
  name: string;
  organization: string;
  email: string;
  intent: string;
  message: string;
}

export interface ContactResponse {
  status: string;
  message_id: number;
  notified: boolean;
  timestamp: string;
}

export function getApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://127.0.0.1:8000";
    }
  }
  return "http://127.0.0.1:8000";
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 7000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchBackendHealth(): Promise<HealthResponse | null> {
  try {
    const res = await fetchWithTimeout(`${getApiBase()}/api/health`, {}, 3500);
    if (!res.ok) return null;
    return (await res.json()) as HealthResponse;
  } catch {
    return null;
  }
}

export const DEFAULT_TELEMETRY_SNAPSHOT: TelemetrySnapshot = {
  updated_at: "",
  cached: false,
  backendOnline: false,
  summary: {
    total_dsa_solved: 616,
    total_2026_submissions: 380,
    total_active_days: 42,
  },
  platforms: {
    launchpad: {
      handle: "prakhar",
      solved: 297,
      available: 1533,
      active_days: 42,
      breakdown: { easy: 139, medium: 124, hard: 34 },
      source: "verified_snapshot",
    },
    gfg: {
      handle: "prakhargubdk2",
      solved: 195,
      coding_score: 701,
      submissions_2026: 262,
      breakdown: { school: 0, basic: 17, easy: 52, medium: 103, hard: 23 },
      source: "verified_screenshot",
    },
    leetcode: {
      handle: "80_Prakhar_Gupta_81",
      solved: 124,
      rating: 1434,
      peak_rating: 1459,
      source: "verified_baseline",
    },
    codeforces: {
      handle: "Prakhar_Gupta_8081",
      solved: null,
      rating: "Fetching...",
      max_rating: "--",
      rank: "--",
      source: "syncing",
    },
    github: {
      handle: "Prakhar6947",
      public_repos: 18,
      followers: 5,
      total_stars: 12,
      languages: ["Python", "TypeScript", "C++"],
      source: "verified_baseline",
    },
  },
  unified_calendar_2026: {},
};

export async function fetchTelemetryData(refresh = false): Promise<TelemetrySnapshot> {
  try {
    const res = await fetchWithTimeout(
      `${getApiBase()}/api/telemetry${refresh ? "?refresh=true" : ""}`,
      {},
      8000
    );
    if (res.ok) {
      const data = await res.json();
      if (data?.platforms) {
        return { ...data, backendOnline: true };
      }
    }
  } catch {
    // Fallback to direct public API calls when FastAPI backend is offline
  }

  const fallback: TelemetrySnapshot = structuredClone(DEFAULT_TELEMETRY_SNAPSHOT);
  fallback.updated_at = new Date().toISOString();

  await Promise.allSettled([
    (async () => {
      const [infoRes, statusRes] = await Promise.all([
        fetchWithTimeout(
          "https://codeforces.com/api/user.info?handles=Prakhar_Gupta_8081",
          {},
          4000
        ),
        fetchWithTimeout(
          "https://codeforces.com/api/user.status?handle=Prakhar_Gupta_8081&from=1&count=1000",
          {},
          4000
        ),
      ]);
      if (infoRes.ok) {
        const info = await infoRes.json();
        const u = info?.result?.[0];
        if (u) {
          fallback.platforms.codeforces.rating = u.rating || "Unrated";
          fallback.platforms.codeforces.max_rating = u.maxRating || "--";
          fallback.platforms.codeforces.rank = u.rank || "newbie";
          fallback.platforms.codeforces.source = "live_api";
        }
      }
      if (statusRes.ok) {
        const st = await statusRes.json();
        if (st?.status === "OK") {
          const solved = new Set<string>();
          const cal: Record<string, number> = {};
          for (const s of st.result || []) {
            if (s.verdict === "OK" && s.problem) {
              solved.add(`${s.problem.contestId || ""}-${s.problem.index}-${s.problem.name}`);
            }
            if (s.creationTimeSeconds) {
              const dt = new Date(s.creationTimeSeconds * 1000);
              if (dt.getFullYear() === 2026) {
                const key = dt.toISOString().slice(0, 10);
                cal[key] = (cal[key] || 0) + 1;
              }
            }
          }
          fallback.platforms.codeforces.solved = solved.size;
          fallback.platforms.codeforces.calendar_2026 = cal;
          fallback.platforms.codeforces.source = "live_api";
        }
      }
    })(),
    (async () => {
      const [uRes, rRes, eRes] = await Promise.all([
        fetchWithTimeout("https://api.github.com/users/Prakhar6947", {}, 4000),
        fetchWithTimeout("https://api.github.com/users/Prakhar6947/repos?per_page=100", {}, 4000),
        fetchWithTimeout(
          "https://api.github.com/users/Prakhar6947/events/public?per_page=100",
          {},
          4000
        ),
      ]);
      if (uRes.ok) {
        const u = await uRes.json();
        if (typeof u.public_repos === "number") fallback.platforms.github.public_repos = u.public_repos;
        if (typeof u.followers === "number") fallback.platforms.github.followers = u.followers;
      }
      if (rRes.ok) {
        const repos = await rRes.json();
        if (Array.isArray(repos)) {
          fallback.platforms.github.total_stars = repos.reduce(
            (sum, r) => sum + (r.stargazers_count || 0),
            0
          );
          const langs: Record<string, number> = {};
          for (const r of repos) {
            if (r.language) langs[r.language] = (langs[r.language] || 0) + 1;
          }
          const top = Object.entries(langs)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(([l]) => l);
          if (top.length) fallback.platforms.github.languages = top;
          fallback.platforms.github.source = "live_api";
        }
      }
      if (eRes.ok) {
        const events = await eRes.json();
        if (Array.isArray(events)) {
          const cal: Record<string, number> = {};
          for (const ev of events) {
            if (ev.created_at && ev.created_at.startsWith("2026-")) {
              const key = ev.created_at.slice(0, 10);
              cal[key] = (cal[key] || 0) + 1;
            }
          }
          fallback.platforms.github.calendar_2026 = cal;
        }
      }
    })(),
  ]);

  if (fallback.platforms.codeforces.source === "syncing") {
    fallback.platforms.codeforces.rating = "Profile Linked";
    fallback.platforms.codeforces.source = "verified_baseline";
  }
  const cfCount = fallback.platforms.codeforces.solved ?? 0;
  fallback.summary.total_dsa_solved =
    fallback.platforms.launchpad.solved +
    fallback.platforms.gfg.solved +
    fallback.platforms.leetcode.solved +
    cfCount;

  return fallback;
}

export function localPandaFallback(q: string): string {
  const l = q.toLowerCase().trim();
  if (l.includes("bamboo") || l.includes("eat") || l.includes("snack")) {
    return "*CRUNCH CRUNCH* 🎋 Nothing beats fresh bamboo while reviewing Prakhar’s LangGraph pipelines! [EMOTION:eating]";
  }
  if (l.includes("play") || l.includes("dance") || l.includes("cute")) {
    return "Watch this bamboo spin!! 🐼🎋 Ask me about any of Prakhar’s 7 systems anytime! [EMOTION:playing]";
  }
  if (["hi", "hello", "hey", "yo", "namaste"].some((w) => l.split(/\s+/).includes(w))) {
    return "Hey! 🐼 Headphones on, bamboo ready — ask me about Prakhar's 7 systems, Skillairo internship, IIT Mandi honors, or coding stats! [EMOTION:greeting]";
  }
  if (
    l.includes("message") ||
    l.includes("contact") ||
    l.includes("hire") ||
    l.includes("email")
  ) {
    return "I'd love to help you reach Prakhar! I've opened the Message Prakhar composer — write a quick note and I can polish and send it straight to his inbox. [COMPOSE_MSG] [EMOTION:excited]";
  }
  if (l.includes("claim")) {
    return "ClaimGuard is a containerized Next.js 15 + FastAPI + Postgres 16 TPA claims platform with a 3-tier rule engine, HTTP 422 gatekeeper, and <0.75 Gemini quarantine tray. [OPEN:claimguard] [EMOTION:excited]";
  }
  if (l.includes("eeg")) {
    return "EEG2Video reconstructs 6-frame @ 3 FPS video from 62-channel EEG brain signals using STFT, CLIP, ViT Seq2Seq, DANA, and Stable Diffusion v1.5 (0.70 SSIM, 31.44 dB PSNR). [OPEN:eeg2video] [EMOTION:proud]";
  }
  if (l.includes("skillairo") || l.includes("intern") || l.includes("experience")) {
    return "At Skillairo (Jul–Sep 2025), Prakhar built LightGBM/Scikit-learn pipelines across 10k+ records with 40+ features, lifting OOF ROC-AUC by +10.4%. [SCROLL:chronicle] [EMOTION:proud]";
  }
  if (l.includes("stack") || l.includes("skill") || l.includes("python") || l.includes("react")) {
    return "Prakhar's core stack spans Python (FastAPI, PyTorch, LangGraph), TypeScript (Next.js 15, React 19), PostgreSQL 16, Docker, ROS2 Humble, and UE5! [SCROLL:stack] [EMOTION:curious]";
  }
  if (l.includes("日本語")) {
    return "こんにちは！プラカール・グプタのAIパンダです🐼 IITマンディ機械工学科3年生で、Python・TypeScript・FastAPI・LangGraphを用いたフルスタックおよびAIシステム開発を行っています。日本でのキャリアを目指しています！ [EMOTION:happy]";
  }
  return "Prakhar has shipped 7 production & research systems across Agentic AI, Full-Stack, and Multimodal ML, solved 616+ verified DSA problems (Launchpad 297, GfG 195, LeetCode 124 + Codeforces), and lifted OOF ROC-AUC by +10.4% at Skillairo. [SCROLL:works] [EMOTION:proud]";
}

export async function sendPandaChat(
  message: string,
  history: ChatTurn[]
): Promise<ChatResponse> {
  try {
    const res = await fetchWithTimeout(
      `${getApiBase()}/api/chat`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history: history.slice(-12) }),
      },
      15000
    );
    if (res.ok) {
      return (await res.json()) as ChatResponse;
    }
  } catch {
    // Fallback below
  }
  return {
    reply: localPandaFallback(message),
    provider: "client_fallback",
  };
}

export async function polishVisitorMessage(payload: {
  name: string;
  organization: string;
  intent: string;
  raw_notes: string;
}): Promise<PolishResponse> {
  try {
    const res = await fetchWithTimeout(
      `${getApiBase()}/api/polish`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      14000
    );
    if (res.ok) {
      return (await res.json()) as PolishResponse;
    }
  } catch {
    // Fallback below
  }

  const orgPart = payload.organization ? ` from ${payload.organization}` : "";
  return {
    polished: `Hi Prakhar,\n\nI'm ${payload.name}${orgPart}. I was impressed by your work on ClaimGuard, Agentic Workflow Engine, and EEG2Video, and would love to connect regarding ${payload.intent}.${payload.raw_notes ? ` ${payload.raw_notes}` : ""}\n\nLooking forward to hearing from you!`,
    provider: "client_fallback",
  };
}

export async function submitContactMessage(
  payload: ContactPayload
): Promise<ContactResponse> {
  const res = await fetchWithTimeout(
    `${getApiBase()}/api/contact`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
    10000
  );
  if (!res.ok) {
    let detail = `Failed to deliver message (HTTP ${res.status}).`;
    try {
      const err = await res.json();
      if (err?.detail) detail = String(err.detail);
    } catch {
      // ignore json parse error
    }
    throw new Error(detail);
  }
  return (await res.json()) as ContactResponse;
}
