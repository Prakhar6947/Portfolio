"""Optional instant notifications via SMTP email and Discord/Slack webhooks."""

from __future__ import annotations

import asyncio
import logging
import smtplib
from email.message import EmailMessage

import httpx

from app.config import settings
from app.schemas import ContactRequest

logger = logging.getLogger("portfolio.backend.notifications")


def _send_smtp_sync(msg_req: ContactRequest, msg_id: int) -> bool:
    """Send an instant email notification to Prakhar if SMTP env vars are set."""
    if not (settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD):
        return False
    email_msg = EmailMessage()
    email_msg["Subject"] = f"[Portfolio #{msg_id}] {msg_req.intent} — from {msg_req.name}"
    email_msg["From"] = settings.SMTP_USER
    email_msg["To"] = settings.NOTIFY_EMAIL
    if msg_req.email:
        email_msg["Reply-To"] = msg_req.email
    email_msg.set_content(
        f"New message from your interactive portfolio:\n\n"
        f"ID: #{msg_id}\n"
        f"Name: {msg_req.name}\n"
        f"Organization: {msg_req.organization or '—'}\n"
        f"Email: {msg_req.email or '—'}\n"
        f"Intent: {msg_req.intent}\n\n"
        f"Message:\n{msg_req.message}\n"
    )
    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
        server.starttls()
        server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        server.send_message(email_msg)
    return True


async def dispatch_notifications(msg_req: ContactRequest, msg_id: int) -> bool:
    """Send non-blocking SMTP and/or Webhook notifications."""
    notified = False
    if settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD:
        try:
            notified = await asyncio.to_thread(_send_smtp_sync, msg_req, msg_id) or notified
        except Exception as exc:
            logger.warning("SMTP dispatch failed for #%s: %s", msg_id, exc)

    if settings.WEBHOOK_URL:
        try:
            text_payload = (
                f"🐼 **New Portfolio Message #{msg_id}**\n"
                f"**From:** {msg_req.name} ({msg_req.organization or 'Independent'})\n"
                f"**Email:** {msg_req.email or 'N/A'} | **Intent:** {msg_req.intent}\n"
                f">>> {msg_req.message}"
            )
            async with httpx.AsyncClient(timeout=httpx.Timeout(6.0)) as client:
                res = await client.post(
                    settings.WEBHOOK_URL,
                    json={"content": text_payload, "text": text_payload},
                )
                if 200 <= res.status_code < 300:
                    notified = True
        except Exception as exc:
            logger.warning("Webhook dispatch failed for #%s: %s", msg_id, exc)
    return notified
