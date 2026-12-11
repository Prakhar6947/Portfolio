"""Environment-driven application configuration."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import List

BASE_DIR = Path(__file__).resolve().parent.parent

try:
    from dotenv import load_dotenv

    load_dotenv(dotenv_path=BASE_DIR / ".env")
except ImportError:
    pass


def _parse_cors_origins(raw: str) -> List[str]:
    origins = [origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip()]
    return origins or ["*"]


@dataclass
class Settings:
    """Application settings loaded from environment variables."""

    GEMINI_API_KEY: str = field(default_factory=lambda: os.getenv("GEMINI_API_KEY", "").strip())
    GEMINI_MODEL: str = field(default_factory=lambda: os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip())
    GITHUB_TOKEN: str = field(default_factory=lambda: os.getenv("GITHUB_TOKEN", "").strip())

    # Profile handles
    GITHUB_USER: str = field(default_factory=lambda: os.getenv("GITHUB_USER", "Prakhar6947").strip())
    LEETCODE_USER: str = field(default_factory=lambda: os.getenv("LEETCODE_USER", "80_Prakhar_Gupta_81").strip())
    CODEFORCES_USER: str = field(default_factory=lambda: os.getenv("CODEFORCES_USER", "Prakhar_Gupta_8081").strip())
    GFG_USER: str = field(default_factory=lambda: os.getenv("GFG_USER", "prakhargubdk2").strip())

    # Storage & Cache
    DB_PATH: str = field(default_factory=lambda: os.getenv("DB_PATH", str(BASE_DIR / "data" / "portfolio.db")))
    TELEMETRY_TTL_SECONDS: int = field(
        default_factory=lambda: int(os.getenv("TELEMETRY_TTL_SECONDS", "900"))
    )

    # Security & CORS
    CORS_ORIGINS: List[str] = field(
        default_factory=lambda: _parse_cors_origins(os.getenv("CORS_ORIGINS", "*"))
    )
    ADMIN_API_KEY: str = field(default_factory=lambda: os.getenv("ADMIN_API_KEY", "").strip())

    # Optional Instant Notifications (SMTP Email + Discord/Slack Webhook)
    NOTIFY_EMAIL: str = field(default_factory=lambda: os.getenv("NOTIFY_EMAIL", "prakhargupta6947@gmail.com").strip())
    SMTP_HOST: str = field(default_factory=lambda: os.getenv("SMTP_HOST", "").strip())
    SMTP_PORT: int = field(default_factory=lambda: int(os.getenv("SMTP_PORT", "587")))
    SMTP_USER: str = field(default_factory=lambda: os.getenv("SMTP_USER", "").strip())
    SMTP_PASSWORD: str = field(default_factory=lambda: os.getenv("SMTP_PASSWORD", "").strip())
    WEBHOOK_URL: str = field(default_factory=lambda: os.getenv("WEBHOOK_URL", "").strip())


def load_settings() -> Settings:
    """Instantiate a fresh Settings object from current environment variables."""
    return Settings()


settings = load_settings()
