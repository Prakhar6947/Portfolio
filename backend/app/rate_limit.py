"""In-memory per-IP sliding-window rate limiting."""

from __future__ import annotations

import hashlib
import time
from collections import defaultdict, deque
from typing import Deque, Dict

from fastapi import HTTPException, Request, status


class SlidingWindowLimiter:
    """Lightweight per-IP sliding-window rate limiter."""

    def __init__(self, max_requests: int, window_seconds: int) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    def check(self, key: str) -> None:
        now = time.monotonic()
        bucket = self._hits[key]
        while bucket and now - bucket[0] > self.window_seconds:
            bucket.popleft()
        if len(bucket) >= self.max_requests:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded. Please wait a moment before trying again.",
            )
        bucket.append(now)

    def reset(self) -> None:
        self._hits.clear()


chat_limiter = SlidingWindowLimiter(max_requests=35, window_seconds=300)
contact_limiter = SlidingWindowLimiter(max_requests=8, window_seconds=600)


def client_ip_hash(request: Request) -> str:
    """Hash client IP for privacy-preserving rate limiting and audit logs."""
    forwarded = request.headers.get("x-forwarded-for", "")
    ip = (
        forwarded.split(",")[0].strip()
        if forwarded
        else (request.client.host if request.client else "unknown")
    )
    return hashlib.sha256(ip.encode("utf-8")).hexdigest()[:16]
