"""FastAPI application entrypoint and route definitions."""

from __future__ import annotations

import logging
import re
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Optional

from fastapi import Depends, FastAPI, Header, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import (
    init_db,
    insert_contact_message,
    list_contact_messages,
    load_telemetry_snapshot,
    log_chat_turn,
    mark_message_notified,
)
from app.notifications import dispatch_notifications
from app.panda import (
    PANDA_SYSTEM_PROMPT,
    call_gemini_rest,
    deterministic_panda_fallback,
    polish_message_text,
)
from app.portfolio_data import PORTFOLIO_DATA
from app.rate_limit import chat_limiter, client_ip_hash, contact_limiter
from app.schemas import (
    ChatRequest,
    ChatResponse,
    ContactRequest,
    ContactResponse,
    PolishRequest,
    PolishResponse,
)
from app.telemetry import (
    VERIFIED_BASELINE,
    aggregate_telemetry,
    warm_telemetry_cache_from_db,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("portfolio.backend")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    warm_telemetry_cache_from_db()
    yield


def verify_admin_key(x_admin_key: Optional[str] = Header(default=None)) -> None:
    """Protect Prakhar's private message inbox with ADMIN_API_KEY."""
    if not settings.ADMIN_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="ADMIN_API_KEY is not configured on the server.",
        )
    if x_admin_key != settings.ADMIN_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin key.",
        )


def create_app() -> FastAPI:
    app = FastAPI(
        title="Prakhar Gupta — Interactive 3D/2D Portfolio API",
        version="2.0.0",
        description="FastAPI backend powering Next.js frontend: CORS-free coding telemetry, Gemini AI Panda proxy, and SQLite contact inbox.",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )

    @app.get("/")
    async def root():
        return {
            "service": "prakhar-portfolio-backend",
            "version": "2.0.0",
            "docs": "/docs",
            "health": "/api/health",
            "telemetry": "/api/telemetry",
            "portfolio": "/api/portfolio",
        }

    @app.get("/live")
    async def liveness():
        return {"status": "alive"}

    @app.get("/ready")
    async def readiness():
        return {"status": "ready"}

    @app.get("/api/health")
    async def health():
        return {
            "status": "ok",
            "service": "prakhar-portfolio-backend",
            "gemini_configured": bool(settings.GEMINI_API_KEY),
            "smtp_configured": bool(settings.SMTP_HOST and settings.SMTP_USER),
            "webhook_configured": bool(settings.WEBHOOK_URL),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

    @app.get("/api/portfolio")
    async def get_portfolio():
        """Return canonical structured portfolio metadata."""
        return PORTFOLIO_DATA

    @app.get("/api/telemetry")
    async def get_telemetry(refresh: bool = False):
        """Return CORS-free aggregated telemetry from Codeforces, LeetCode, GitHub, GfG & Launchpad."""
        try:
            return await aggregate_telemetry(force_refresh=refresh)
        except Exception as exc:
            logger.error("Telemetry aggregation error: %s", exc)
            snap = load_telemetry_snapshot()
            if snap:
                return {**snap, "cached": True}
            return {"platforms": VERIFIED_BASELINE, "cached": True}

    @app.post("/api/chat", response_model=ChatResponse)
    async def chat_with_panda(body: ChatRequest, request: Request):
        """Server-side Gemini proxy for Prakhar's AI Panda with instant deterministic fallback."""
        chat_limiter.check(client_ip_hash(request))
        reply = await call_gemini_rest(
            user_prompt=body.message,
            system_instruction=PANDA_SYSTEM_PROMPT,
            history=body.history,
            override_key=body.api_key,
        )
        provider = f"gemini:{settings.GEMINI_MODEL}" if reply else "deterministic_fallback"
        final_reply = reply or deterministic_panda_fallback(body.message)
        log_chat_turn(body.message, provider)
        return ChatResponse(reply=final_reply, provider=provider)

    @app.post("/api/polish", response_model=PolishResponse)
    async def polish_message(body: PolishRequest, request: Request):
        """Polish rough visitor/recruiter notes into a concise message to Prakhar."""
        chat_limiter.check(client_ip_hash(request))
        polished, provider = await polish_message_text(
            name=body.name,
            organization=body.organization,
            intent=body.intent,
            raw_notes=body.raw_notes,
        )
        return PolishResponse(polished=polished, provider=provider)

    @app.post("/api/contact", response_model=ContactResponse)
    async def submit_contact_message(body: ContactRequest, request: Request):
        """Persist direct message to SQLite and optionally notify Prakhar via SMTP or Webhook."""
        ip_h = client_ip_hash(request)
        contact_limiter.check(ip_h)
        now = datetime.now(timezone.utc).isoformat()

        clean_email = body.email.strip()
        if clean_email and not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", clean_email):
            raise HTTPException(status_code=422, detail="Please enter a valid email address.")

        msg_id = insert_contact_message(
            name=body.name.strip(),
            organization=body.organization.strip(),
            email=clean_email,
            intent=body.intent.strip(),
            message=body.message.strip(),
            ip_hash=ip_h,
            created_at=now,
        )

        notified = await dispatch_notifications(body, msg_id)
        if notified:
            mark_message_notified(msg_id)

        logger.info("Received contact message #%s from %s (notified=%s)", msg_id, body.name, notified)
        return ContactResponse(status="delivered", message_id=msg_id, notified=notified, timestamp=now)

    @app.get("/api/messages", dependencies=[Depends(verify_admin_key)])
    async def list_messages(limit: int = 50):
        """Private endpoint for Prakhar to inspect stored recruiter/visitor messages."""
        messages = list_contact_messages(limit=limit)
        return {"count": len(messages), "messages": messages}

    return app


app = create_app()
