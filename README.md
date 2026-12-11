<div align="center">

# 修 · Prakhar Gupta — Interactive 3D Portfolio & AI Platform

**Apple Liquid Glass · Aizome Sumi (`藍墨`) & Urushi Nocturne (`漆黒`) · Next.js 16 + FastAPI**

*An interactive 3D/2D WebGL developer atelier, live 5-platform coding telemetry aggregator, and Gemini-powered AI Panda assistant built for Summer 2027 engineering internships and Japan tech roles.*

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=for-the-badge&logo=next.js&logoColor=white)](./frontend)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](./frontend/tsconfig.json)
[![Three.js](https://img.shields.io/badge/Three.js-r187-060811?style=for-the-badge&logo=three.js&logoColor=white)](./frontend/src/components/BackgroundCanvas3D.tsx)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.12-009688?style=for-the-badge&logo=fastapi&logoColor=white)](./backend)
[![SQLite](https://img.shields.io/badge/SQLite-Zero%20Config-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](./backend/app/database.py)
[![Docker](https://img.shields.io/badge/Docker-Compose%20Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](./docker-compose.yml)

[Quick Start](#-2-minute-local-setup) · [Architecture](#-system-architecture) · [API Reference](#-fastapi-endpoint-reference) · [Deployment](#-cloud--container-deployment)

</div>

---

## ✨ Experience Highlights

| Layer | Capability | Details |
| :--- | :--- | :--- |
| **3D / 2D Canvas Engine** | **Kinetic Origami Wave Field** | Real-time `52×36` Three.js mesh, wireframe overlay, 16 tetrahedron shards, 8 CFD streamlines, cursor deformation, click shockwaves, `Inspect 3D` orbit/zoom HUD, and an automatic `HD · 60` / `ECO · 30` FPS governor. |
| **Visual System** | **Apple Liquid Glass & Dual Themes** | Seamless switching between **藍墨 Aizome Sumi** (vermilion & kintsugi gold) and **漆黒 Urushi Nocturne** (celadon jade & sakura-copper) with cursor-tracking `--mx` / `--my` specular refraction sheen. |
| **Exhibitions (`07`)** | **Flagship Monographs + Live Topology** | Interactive project cards for **ClaimGuard**, **Agentic Workflow Engine**, **SwasthiQ Clinic Agent**, **EmoBot**, **Autonomous Research Agent (CRAG)**, **EEG2Video**, and **MedBrief AI**, with floating 2D animated SVG architecture previews and smooth slide-in monograph drawers. |
| **Live Telemetry** | **5-Platform Aggregator & 2026 Heatmap** | CORS-free FastAPI aggregation across **Codeforces**, **LeetCode GraphQL**, **GitHub**, **GeeksforGeeks**, and **NxtWave Launchpad** with 15-minute TTL caching, SQLite snapshot persistence, a unified 2026 activity calendar, and a **44-Skill Mastery Atlas**. |
| **AI Panda Assistant** | **Gemini Text Chat + Direct Dispatch** | Free-roaming, draggable 2D SVG Panda with 14 expressive states, bamboo interactions, contextual chapter pop-ups, server-side Gemini text chat (`gemini-3.5-flash-lite` + deterministic fallback), AI message polishing, and instant SQLite + SMTP/Webhook inbox delivery. |
| **Navigation & Dossier** | **`⌘K` Palette & Printable Resume** | Sliding capsule navigation pill synced with `IntersectionObserver` scroll-spy, `⌘K` / `Ctrl+K` quick-jump command palette, full-screen index drawer, and print-ready Executive Resume Dossier. |

---

## 🏗 System Architecture

```mermaid
flowchart LR
    U["Visitor Browser"] --> FE["Next.js 16 Frontend (:3000)<br/>TypeScript · Three.js · Liquid Glass CSS"]

    FE -->|"REST / JSON (CORS)"| BE["FastAPI Backend (:8000)<br/>Uvicorn · Sliding-Window Rate Limiter"]

    BE -->|"GET /api/telemetry<br/>15m TTL Cache"| EXT["External Coding Platforms<br/>Codeforces · LeetCode GraphQL · GitHub · GfG"]
    BE -->|"POST /api/chat & /api/polish<br/>Server-Side Key"| GEM["Google Gemini REST API<br/>gemini-3.5-flash-lite + Model Fallback"]
    BE -->|"POST /api/contact<br/>Persist + Snapshots"| DB[("SQLite Database<br/>contact_messages · telemetry_snapshots · chat_logs")]
    BE -->|"Async Dispatch"| ALERT["Notifications<br/>Gmail SMTP · Discord / Slack Webhook"]
```

---

## 📁 Repository Structure

```text
Portfolio/
├── frontend/                          # Next.js 16 (App Router + TypeScript) — Vercel-ready
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx             # Self-hosted Google Fonts (next/font) & metadata
│   │   │   ├── page.tsx               # App entry rendering PortfolioShell
│   │   │   ├── globals.css            # Liquid Glass tokens, animations, themes & print styles
│   │   │   └── icon.svg               # Hanko seal (修) favicon
│   │   ├── components/
│   │   │   ├── BackgroundCanvas3D.tsx # Three.js kinetic origami wave field & FPS governor
│   │   │   ├── BackgroundCanvas2D.tsx # Floating 2D sumi-ink & gold/vermilion embers
│   │   │   ├── InspectHud.tsx         # 3D orbit/zoom HUD & turbulence/elevation sliders
│   │   │   ├── FloatingNavbar.tsx     # Capsule navbar with sliding active pill
│   │   │   ├── AtelierSection.tsx     # 01 Hero & KPI strip
│   │   │   ├── WorksSection.tsx       # 02 Selected Works (07) + live hover arch popover
│   │   │   ├── ProjectDiagram.tsx     # Typed animated SVG system topology diagrams
│   │   │   ├── TelemetrySection.tsx   # 03 Coding telemetry, 2026 heatmap & 44-skill atlas
│   │   │   ├── ChronicleSection.tsx   # 04 Skillairo internship, honors & IIT Mandi education
│   │   │   ├── StackSection.tsx       # 05 Interactive relational technical stack matrix
│   │   │   ├── ContactSection.tsx     # 06 Direct dispatch & verified external links
│   │   │   ├── PandaAssistant.tsx     # 2D expressive Panda + text chat + message composer
│   │   │   ├── MonographModal.tsx     # Animated slide-over project monograph drawer
│   │   │   ├── NavDrawer.tsx          # Full-screen Liquid Glass menu index
│   │   │   ├── CommandPalette.tsx     # ⌘K quick jump modal
│   │   │   ├── ResumeModal.tsx        # Printable executive resume dossier
│   │   │   └── PortfolioShell.tsx     # Unified state, scroll-spy, theme & shortcuts
│   │   ├── data/portfolio.ts          # Typed projects, skills, domains & 2026 calendar seed
│   │   └── lib/api.ts                 # Typed FastAPI client with graceful offline fallbacks
│   ├── next.config.ts                 # Next.js config (standalone support & allowedDevOrigins)
│   ├── Dockerfile                     # Multi-stage production container
│   └── .env.example                   # Frontend environment template
│
├── backend/                           # FastAPI Production Service — Render / Docker-ready
│   ├── app/
│   │   ├── main.py                    # App factory, CORS middleware, lifespan & routes
│   │   ├── config.py                  # Environment settings & CORS normalization
│   │   ├── database.py                # SQLite schema & persistence helpers
│   │   ├── schemas.py                 # Pydantic v2 request/response models
│   │   ├── telemetry.py               # Async httpx 5-platform aggregator + TTL cache
│   │   ├── panda.py                   # Gemini REST proxy + model fallback + deterministic mode
│   │   ├── notifications.py           # Non-blocking SMTP & Discord/Slack webhook dispatcher
│   │   ├── portfolio_data.py          # Canonical /api/portfolio JSON payload
│   │   └── rate_limit.py              # Per-IP sliding-window rate limiter
│   ├── tests/test_api.py              # Pytest API test suite
│   ├── server.py                      # ASGI entrypoint (`uvicorn server:app`)
│   ├── Dockerfile                     # Non-root Python 3.12 container
│   ├── render.yaml                    # Backend-only Render Blueprint
│   ├── requirements.txt               # Production Python dependencies
│   ├── requirements-dev.txt           # Test & dev dependencies
│   └── .env.example                   # Backend environment template
│
├── render.yaml                        # Combined Render Blueprint (API + Web)
├── docker-compose.yml                 # One-command full-stack Docker orchestration
└── Makefile                           # Local dev, lint, build & test shortcuts
```

---

## ⚡ 2-Minute Local Setup

### 1. Start the FastAPI Backend (`:8000`)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
# Optional: add GEMINI_API_KEY, ADMIN_API_KEY, WEBHOOK_URL or Gmail App Password to .env
uvicorn server:app --reload --port 8000
```
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`
- Health Probe: `http://127.0.0.1:8000/api/health`
- Aggregated Telemetry: `http://127.0.0.1:8000/api/telemetry`

### 2. Start the Next.js Frontend (`:3000`)
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Open **`http://localhost:3000`** in your browser.

---

## 🔌 FastAPI Endpoint Reference

| Method | Endpoint | Purpose | Auth / Protection |
| :--- | :--- | :--- | :--- |
| `GET` | `/live`, `/ready`, `/api/health` | Container liveness, readiness, and service config status | Public |
| `GET` | `/api/portfolio` | Canonical profile & project metadata | Public |
| `GET` | `/api/telemetry?refresh=false` | Aggregated 5-platform DSA stats & 2026 calendar (`15m` TTL cache) | Public |
| `POST` | `/api/chat` | Gemini AI Panda text chat proxy with automatic `404` model fallback & deterministic fallback | Rate-limited (`35 / 5m`) |
| `POST` | `/api/polish` | AI-assisted visitor message polishing | Rate-limited (`35 / 5m`) |
| `POST` | `/api/contact` | Persists inquiry to SQLite & sends optional SMTP / Webhook alert | Rate-limited (`8 / 10m`) |
| `GET` | `/api/messages?limit=50` | Inspect stored recruiter/visitor inquiries | `X-Admin-Key` header |

---

## 🔐 Environment Variables

Never commit real secrets. Copy `.env.example` to `.env` (backend) and `.env.local` (frontend):

<details>
<summary><strong>Backend (<code>backend/.env</code>) & Frontend (<code>frontend/.env.local</code>) Reference</strong></summary>

| Variable | Location | Required | Description |
| :--- | :--- | :---: | :--- |
| `GEMINI_API_KEY` | `backend/.env` | Recommended | Google AI Studio key for live AI Panda chat & message polishing (falls back cleanly if blank). |
| `GEMINI_MODEL` | `backend/.env` | No | Defaults to `gemini-3.5-flash-lite` with automatic fallback across newer/lite Gemini models. |
| `ADMIN_API_KEY` | `backend/.env` | Recommended | Secret header token (`X-Admin-Key`) protecting `GET /api/messages`. |
| `CORS_ORIGINS` | `backend/.env` | Yes | Comma-separated allowed frontend origins (e.g. `http://localhost:3000,https://your-site.vercel.app`). |
| `GITHUB_TOKEN` | `backend/.env` | No | Optional PAT raising GitHub API rate limit from `60/hr` to `5,000/hr`. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `NOTIFY_EMAIL` | `backend/.env` | No | Optional Gmail SMTP (Google App Password) alerts on new contact messages. |
| `WEBHOOK_URL` | `backend/.env` | No | Optional Discord or Slack webhook URL for instant message notifications. |
| `DB_PATH` | `backend/.env` | No | SQLite file path (defaults to `./data/portfolio.db`). |
| `NEXT_PUBLIC_API_URL` | `frontend/.env.local` | Yes | Public URL of your FastAPI service (`http://127.0.0.1:8000` locally). |

</details>

---

## 🚀 Cloud & Container Deployment

### Option A — Vercel (Frontend) + Render (Backend) *(Recommended)*
1. **Deploy FastAPI on Render:**
   - Create a **Web Service** (or use `backend/render.yaml`) with **Root Directory** = `backend`.
   - Build: `pip install -r requirements.txt` · Start: `uvicorn server:app --host 0.0.0.0 --port $PORT`.
   - Set `GEMINI_API_KEY`, `ADMIN_API_KEY`, and optional `WEBHOOK_URL` / `SMTP_*`.
2. **Deploy Next.js on Vercel:**
   - Import the repo in Vercel with **Root Directory** = `frontend`.
   - Set Environment Variable: `NEXT_PUBLIC_API_URL=https://your-fastapi-service.onrender.com`.
3. Update `CORS_ORIGINS` on Render to include your Vercel production URL.

### Option B — One-Click Render Blueprint
Push to GitHub and create a **Blueprint** in Render using the root [`render.yaml`](./render.yaml) to deploy both `prakhar-portfolio-api` and `prakhar-portfolio-web` together.

### Option C — Docker Compose (Local Production / VPS)
```bash
cp backend/.env.example backend/.env
docker compose up --build
```
Serves Next.js on `http://localhost:3000` and FastAPI on `http://localhost:8000` with persistent SQLite storage (`backend_data` volume).

---

## 🧪 Verification & Useful Commands

```bash
# Backend unit & API integration tests
cd backend && .venv/bin/pytest -v

# Frontend TypeScript check & production build
cd frontend && npm run lint && npm run build
```

You can also use the included [`Makefile`](./Makefile):
- `make backend-test` — runs `pytest -v`
- `make frontend-build` — runs `tsc --noEmit` and `next build`
- `make docker-up` — builds and starts both containers

---

<div align="center">

**Prakhar Gupta** · IIT Mandi (B.Tech Mechanical Engineering &apos;28) · Mandi, IN ↔ Tokyo, JP

[GitHub](https://github.com/Prakhar6947) · [LeetCode](https://leetcode.com/u/80_Prakhar_Gupta_81/) · [Codeforces](https://codeforces.com/profile/Prakhar_Gupta_8081) · [GeeksforGeeks](https://www.geeksforgeeks.org/profile/prakhargubdk2) · [Email](mailto:prakhargupta6947@gmail.com)

</div>
# Portfolio
