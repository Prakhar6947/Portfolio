"""Uvicorn ASGI entrypoint (`uvicorn server:app`)."""

from __future__ import annotations

import os

from app.main import app  # noqa: F401

if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=port,
        reload=os.getenv("RELOAD", "false").lower() == "true",
    )
