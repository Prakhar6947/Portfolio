"""Structured canonical portfolio dataset served via /api/portfolio."""

from __future__ import annotations

from typing import Any, Dict

PORTFOLIO_DATA: Dict[str, Any] = {
    "profile": {
        "name": "Prakhar Gupta",
        "hanko": "修 · PG",
        "headline": "Systems, Agentic AI & Full-Stack Engineering",
        "eyebrow": "SUMMER 2027 INTERNSHIPS · JAPAN TECH CAREER · IIT MANDI '28",
        "email": "prakhargupta6947@gmail.com",
        "phone": "+91 8305930456",
        "location": "Mandi, IN ↔ Tokyo, JP",
        "education": {
            "institution": "Indian Institute of Technology (IIT) Mandi",
            "degree": "B.Tech in Mechanical Engineering",
            "period": "Aug 2024 – May 2028",
            "cgpa": "7.59 / 10.0",
            "highlights": [
                "CGPA 7.59 / 10.0",
                "JEE Advanced AIR 6947",
                "JEE Mains AIR 8081 (99.5%)",
                "Class 12th: 92.2%",
                "Class 10th: 91.8%",
            ],
        },
    },
    "projects": [
        {
            "id": "claimguard",
            "num": "01",
            "name": "ClaimGuard",
            "subtitle": "Cashless Claims & TPA Tracking Platform",
            "cat": "fullstack",
            "live": "https://claim-guard-rmwb.vercel.app/",
            "github": "https://github.com/Prakhar6947/ClaimGuard",
        },
        {
            "id": "workflow",
            "num": "02",
            "name": "Agentic Workflow Engine",
            "subtitle": "Multi-Agent IT Ops Orchestrator & Dynamic DAG Runtime",
            "cat": "ai",
            "live": "https://agentic-workflow-automation-iup4.onrender.com/",
            "github": "https://github.com/Prakhar6947/Agentic-Workflow-Automation",
        },
        {
            "id": "swasthiq",
            "num": "03",
            "name": "SwasthiQ Clinic Agent",
            "subtitle": "Deterministic Multilingual Clinic Front Desk Agent",
            "cat": "ai",
            "live": None,
            "github": "https://github.com/Prakhar6947/clinic-front-desk-agent",
        },
        {
            "id": "emobot",
            "num": "04",
            "name": "EmoBot",
            "subtitle": "Real-Time Emotion-Aware Conversational Digital Twin",
            "cat": "ml",
            "live": None,
            "github": "https://github.com/Prakhar6947/Emotion-Aware-bot",
        },
        {
            "id": "crag",
            "num": "05",
            "name": "Autonomous Research Agent",
            "subtitle": "Corrective RAG (CRAG) Multi-Agent Pipeline",
            "cat": "ai",
            "live": None,
            "github": "https://github.com/Prakhar6947/AI-Researcher",
        },
        {
            "id": "eeg2video",
            "num": "06",
            "name": "EEG2Video",
            "subtitle": "Brain-Signal to Video Reconstruction (IIT Mandi CS671)",
            "cat": "ml",
            "live": None,
            "github": "https://github.com/Prakhar6947/Egg2Video",
        },
        {
            "id": "medbrief",
            "num": "07",
            "name": "MedBrief AI",
            "subtitle": "Full-Stack AI Health Record Management Platform",
            "cat": "fullstack",
            "live": None,
            "github": "https://github.com/Prakhar6947/MedBrief",
        },
    ],
}
