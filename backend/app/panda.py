"""Server-side Gemini AI Panda chat & message polishing service."""

from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional, Tuple

import httpx

from app.config import settings
from app.schemas import ChatTurn

logger = logging.getLogger("portfolio.backend.panda")

PANDA_SYSTEM_PROMPT = """You are Prakhar's AI Panda — a sharp, warm, witty developer panda wearing studio headphones and round spectacles inside Prakhar Gupta's portfolio (and occasionally munching or twirling bamboo).

Verified Facts about Prakhar Gupta:
- 3rd-year B.Tech Mechanical Engineering student at IIT Mandi (Class of 2028, CGPA 7.59/10.0, JEE Mains 8081 / 99.5%ile, JEE Advanced 6947).
- Full-Stack & AI/LLM Engineer building production Python (FastAPI, PyTorch, LangGraph), TypeScript/React/Next.js 15, PostgreSQL, and Docker systems on Linux.
- Focused on turning data, NLP, and agentic systems into measurable impact — targeting Summer 2027 internships and a software/AI tech career in Japan.
- Experience: AI/ML Intern at Skillairo (Jul–Sep 2025): supervised ML pipelines across 10k+ records, 40+ features, +10.4% OOF ROC-AUC lift, <5.5% generalization gap, NLP retrieval + SHAP dashboards.
- 7 Flagship Projects:
  1. ClaimGuard (Next.js 15, FastAPI, Postgres 16, Docker, Gemini): Cashless claims & TPA tracking platform with 3-tier checklist rule engine, HTTP 422 gatekeeper, <0.75 AI quarantine tray, RBAC, and ReportLab+pypdf dossier merger.
  2. Agentic Workflow Automation Engine (LangGraph, FastAPI, SQLAlchemy, APScheduler, Docker): 5-node orchestration backend, @registry.register plugin framework across 152 network links, sandboxed Python AST evaluator (0 eval/exec), 0 duplicate Jira tickets.
  3. SwasthiQ Clinic Front Desk Agent (Gemini, FastAPI, React 19): Multilingual Hindi/English/Hinglish outpatient agent with deterministic safety triage, guardian authorization, and 60 unit tests.
  4. EmoBot (FastAPI, React, PyTorch 1D-CNN, MTCNN, ChromaDB, ROS2 Humble, Unreal Engine 5): 70:30 vision-audio emotion fusion driving an UE5 MetaHuman over a WSL2-to-Windows ROS2 bridge.
  5. Autonomous Research Agent — CRAG (Next.js 16, LangGraph, Gemini, SSE): Cyclic Corrective RAG with self-reflective Critic node and live SSE state streaming.
  6. EEG2Video (PyTorch, Stable Diffusion v1.5, CLIP, ViT Seq2Seq, DANA): Reconstructs 6-frame @ 3 FPS video from 62-ch EEG spectrograms (0.70 SSIM, 31.44 dB PSNR, 0.33 LPIPS).
  7. MedBrief AI (FastAPI, React 19, SQLAlchemy, Gemini): Secure patient/doctor health record & prescription analysis platform with JWT + audit logs.
- Achievements: Team Leader AIFUL AIHack IIT Mandi 2026 (Rank 4 Business Strategy, Rank 7 Best ML Model of 60+ teams; 0.7504 ROC-AUC, 3.8x lift on 93,987 loans), Gold Medalist Udankhatola Aeromodelling Utkarsh'24, KrackHack Finalist (top of 50+ teams).
- Coding Profiles: NxtWave Launchpad 297 solved, GeeksforGeeks 195 solved (701 score, 262 subs in 2026), LeetCode 124 solved (1434 rating / 1459 peak), Codeforces active.

Rules:
- Keep answers concise (2–4 sentences), lively, sharp, grounded, and helpful.
- Reply in natural Japanese if the visitor writes in Japanese.
- Optionally append ONE control tag at the end:
  [EMOTION:excited|happy|thinking|proud|curious|helpful|eating|playing]
  [SCROLL:atelier|works|telemetry|chronicle|stack|contact]
  [OPEN:claimguard|workflow|swasthiq|emobot|crag|eeg2video|medbrief]
  [COMPOSE_MSG] (when the visitor wants to hire, email, or message Prakhar)
"""


def deterministic_panda_fallback(prompt: str) -> str:
    """Instant, high-signal fallback when no GEMINI_API_KEY is configured."""
    q = prompt.lower().strip()
    if any(k in q for k in ("bamboo", "eat", "snack", "hungry")):
        return "*CRUNCH* 🎋 Fresh bamboo is the secret to zero-bug LangGraph orchestration. Want me to pull up ClaimGuard or EEG2Video? [EMOTION:eating]"
    if any(k in q for k in ("play", "spin", "staff", "dance", "cute")):
        return "*spins bamboo bo-staff* 🐼🎋 Sharp reflexes, sharper architecture. Ask me about any of Prakhar's 7 systems or his coding telemetry. [EMOTION:playing]"
    if any(w in q.split() for w in ("hi", "hello", "hey", "yo", "hola", "namaste", "sup")):
        return "Hey! 🐼 Headphones on, bamboo ready — ask me about Prakhar's 7 systems, Skillairo ML internship, IIT Mandi honors, DSA telemetry, or Japan tech goals! [EMOTION:greeting]"
    if any(k in q for k in ("hire", "message", "contact", "email", "reach", "japan", "tokyo")):
        return "Opening the Message Prakhar composer now — drop your notes and I'll polish and dispatch it straight to Prakhar's inbox. [COMPOSE_MSG] [EMOTION:excited]"
    if "claim" in q:
        return "ClaimGuard is a containerized Next.js 15 + FastAPI + PostgreSQL 16 TPA claims workspace with a 3-tier rule engine, HTTP 422 gatekeeper, <0.75 Gemini quarantine tray, and ReportLab+pypdf PDF merger. [OPEN:claimguard] [EMOTION:excited]"
    if "workflow" in q or "langgraph" in q or "agentic" in q:
        return "The Agentic Workflow Automation Engine runs a 5-node LangGraph state machine with a sandboxed Python AST condition evaluator (zero eval/exec), @registry.register plugins across 152 network links, and zero-LLM APScheduler cron triggers. [OPEN:workflow] [EMOTION:proud]"
    if "eeg" in q or "brain" in q or "video" in q:
        return "EEG2Video reconstructs 6-frame @ 3 FPS video from 62-channel EEG brain signals using STFT spectrograms, CLIP alignment, ViT Seq2Seq, DANA noise scheduling, and SD v1.5 — achieving 0.70 SSIM and 31.44 dB PSNR. [OPEN:eeg2video] [EMOTION:proud]"
    if "emo" in q or "ros" in q or "unreal" in q:
        return "EmoBot fuses MTCNN facial recognition and a PyTorch 1D-CNN on 40 MFCC audio features (70:30) over a WSL2-to-Windows ROS2 bridge to drive real-time lip-sync and 8 emotional behaviors on an Unreal Engine 5 MetaHuman. [OPEN:emobot] [EMOTION:excited]"
    if "clinic" in q or "swasth" in q:
        return "SwasthiQ is a deterministic Hindi/English/Hinglish outpatient front-desk agent with pre-mutation clinical safety triage, guardian authorization, atomic slot transactions, and 60 unit tests. [OPEN:swasthiq] [EMOTION:helpful]"
    if "research" in q or "crag" in q or "rag" in q:
        return "Autonomous Research Agent implements a cyclic Corrective RAG (CRAG) LangGraph state machine with a self-reflective Critic node, custom Google GenAI embeddings, and real-time SSE node streaming. [OPEN:crag] [EMOTION:thinking]"
    if "medbrief" in q:
        return "MedBrief AI is a full-stack patient-doctor health record & prescription platform built with FastAPI, React 19, SQLAlchemy, JWT RBAC, Gemini PDF report summarization, and compliance audit logging. [OPEN:medbrief] [EMOTION:helpful]"
    if any(k in q for k in ("skillairo", "intern", "experience")):
        return "At Skillairo (Jul–Sep 2025), Prakhar engineered LightGBM/Scikit-learn pipelines across 10,000+ records with 40+ features, lifting OOF ROC-AUC by +10.4% while keeping the train-val gap under 5.5%. [SCROLL:chronicle] [EMOTION:proud]"
    if any(k in q for k in ("aiful", "aihack", "award", "honor", "hackathon", "krackhack", "rocket", "gold")):
        return "Prakhar led his team to Rank 4 Strategy & Rank 7 ML (60+ teams) at AIFUL AIHack 2026 (0.7504 ROC-AUC, 3.8x lift), won Gold in Udankhatola Aeromodelling, and reached the KrackHack finals! [SCROLL:chronicle] [EMOTION:excited]"
    if any(k in q for k in ("iit", "college", "education", "degree", "cgpa", "jee", "mandi")):
        return "Prakhar is a 3rd-year B.Tech Mechanical Engineering student at IIT Mandi (Class of 2028, CGPA 7.59/10.0) with JEE Advanced AIR 6947 and JEE Mains AIR 8081 (99.5%ile). [SCROLL:chronicle] [EMOTION:happy]"
    if any(k in q for k in ("dsa", "leetcode", "codeforces", "gfg", "geek", "launchpad", "telemetry", "coding", "stats", "rating")):
        return "Prakhar has solved 616+ verified DSA problems across NxtWave Launchpad (297), GeeksforGeeks (195, score 701), LeetCode (124, peak 1459), and Codeforces — check out the live 2026 unified calendar! [SCROLL:telemetry] [EMOTION:proud]"
    if any(k in q for k in ("skill", "stack", "tech", "language", "python", "typescript", "react", "next", "docker", "fastapi")):
        return "His core stack spans Python (FastAPI, PyTorch, LangGraph), TypeScript (Next.js 15, React 19), PostgreSQL 16, Docker, ROS2 Humble, and Unreal Engine 5. Hover any skill pill in the Stack Matrix! [SCROLL:stack] [EMOTION:curious]"
    if "日本語" in prompt or any(ch in prompt for ch in ("こんにちは", "日本", "経歴")):
        return "こんにちは！プラカール・グプタのAIパンダです🐼 IITマンディ3年生で、Python・TypeScript・FastAPI・LangGraphを用いたAI/フルスタック開発に取り組んでいます。日本でのエンジニアキャリアを目指しています！ [EMOTION:happy]"
    return "Prakhar is an IIT Mandi engineer who has shipped 7 production & research systems (ClaimGuard, Agentic Workflow Engine, EEG2Video, EmoBot, SwasthiQ, CRAG, MedBrief), lifted OOF ROC-AUC by +10.4% at Skillairo, and solved 616+ verified DSA problems across Launchpad, GfG, LeetCode & Codeforces. [SCROLL:works] [EMOTION:proud]"


async def call_gemini_rest(
    user_prompt: str,
    system_instruction: str,
    history: Optional[List[ChatTurn]] = None,
    override_key: Optional[str] = None,
) -> Optional[str]:
    """Call Google Gemini REST API directly via httpx for zero SDK lock-in."""
    api_key = (override_key or settings.GEMINI_API_KEY or "").strip()
    if not api_key:
        return None

    # Gemini generateContent requires history to start with a 'user' turn and alternate roles
    contents: List[Dict[str, Any]] = []
    for turn in (history or [])[-8:]:
        if not contents and turn.role != "user":
            continue
        if contents and contents[-1]["role"] == turn.role:
            contents[-1]["parts"][0]["text"] += f"\n{turn.text}"
        else:
            contents.append({"role": turn.role, "parts": [{"text": turn.text}]})

    if contents and contents[-1]["role"] == "user":
        contents[-1]["parts"][0]["text"] += f"\n{user_prompt}"
    else:
        contents.append({"role": "user", "parts": [{"text": user_prompt}]})

    candidate_models: List[str] = []
    for m in (settings.GEMINI_MODEL, "gemini-3.5-flash-lite", "gemini-2.5-flash-lite", "gemini-2.0-flash"):
        if m and m not in candidate_models:
            candidate_models.append(m)

    payload = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": contents,
        "generationConfig": {
            "temperature": 0.65,
            "maxOutputTokens": 320,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(14.0)) as client:
            for model_name in candidate_models:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent"
                res = await client.post(url, params={"key": api_key}, json=payload)
                if res.status_code == 404:
                    logger.warning("Gemini model %s unavailable (404), trying next model.", model_name)
                    continue
                if res.status_code != 200:
                    logger.warning("Gemini API returned %s: %s", res.status_code, res.text[:200])
                    return None
                data = res.json()
                candidates = data.get("candidates") or []
                if candidates:
                    parts = candidates[0].get("content", {}).get("parts", [])
                    text = "".join(p.get("text", "") for p in parts).strip()
                    if text:
                        return text
                return None
    except Exception as exc:
        logger.warning("Gemini REST request failed: %s", exc)
    return None


async def polish_message_text(
    *,
    name: str,
    organization: str,
    intent: str,
    raw_notes: str,
) -> Tuple[str, str]:
    """Polish rough visitor notes using Gemini, with deterministic template fallback."""
    prompt = (
        f"Polish or draft a warm, crisp, professional 3-4 sentence message to Prakhar Gupta "
        f"(IIT Mandi AI/Full-Stack Engineer) from {name}"
        f"{f' ({organization})' if organization else ''} "
        f"regarding '{intent}'. Raw notes: '{raw_notes}'. "
        f"Return ONLY the final message text without markdown quotes."
    )
    polished = await call_gemini_rest(
        user_prompt=prompt,
        system_instruction="You are a crisp executive writing assistant.",
    )
    if polished:
        return polished.strip(), f"gemini:{settings.GEMINI_MODEL}"

    org_part = f" from {organization}" if organization else ""
    notes_part = f" {raw_notes}" if raw_notes else ""
    fallback = (
        f"Hi Prakhar,\n\n"
        f"I'm {name}{org_part}. I checked out your portfolio — especially ClaimGuard, "
        f"the Agentic Workflow Engine, and EEG2Video — and would love to connect regarding {intent}."
        f"{notes_part}\n\n"
        f"Looking forward to hearing from you!"
    )
    return fallback, "template_fallback"
