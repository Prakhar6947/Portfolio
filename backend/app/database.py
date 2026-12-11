"""SQLite persistence layer (zero external database required)."""

from __future__ import annotations

import json
import logging
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from app.config import settings

logger = logging.getLogger("portfolio.backend.db")


@contextmanager
def get_db(db_path: Optional[str] = None):
    """Yield a thread-safe SQLite connection with row dictionary access."""
    resolved_path = db_path or settings.DB_PATH
    if resolved_path != ":memory:":
        Path(resolved_path).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(resolved_path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db(db_path: Optional[str] = None) -> None:
    """Create tables if they do not exist."""
    with get_db(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS contact_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                organization TEXT DEFAULT '',
                email TEXT DEFAULT '',
                intent TEXT DEFAULT 'General Inquiry',
                message TEXT NOT NULL,
                ip_hash TEXT DEFAULT '',
                notified INTEGER DEFAULT 0,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS telemetry_snapshots (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                payload_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS chat_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                prompt_preview TEXT NOT NULL,
                provider TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
    logger.info("SQLite database initialized at %s", db_path or settings.DB_PATH)


def save_telemetry_snapshot(payload: Dict[str, Any], db_path: Optional[str] = None) -> None:
    """Persist last-good telemetry JSON so cold starts always serve real data."""
    now = datetime.now(timezone.utc).isoformat()
    with get_db(db_path) as conn:
        conn.execute(
            """
            INSERT INTO telemetry_snapshots (id, payload_json, updated_at)
            VALUES (1, ?, ?)
            ON CONFLICT(id) DO UPDATE SET payload_json = excluded.payload_json,
                                          updated_at = excluded.updated_at
            """,
            (json.dumps(payload), now),
        )


def load_telemetry_snapshot(db_path: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Load the most recent persisted telemetry snapshot, if available."""
    try:
        with get_db(db_path) as conn:
            row = conn.execute(
                "SELECT payload_json FROM telemetry_snapshots WHERE id = 1"
            ).fetchone()
            if row:
                return json.loads(row["payload_json"])
    except Exception as exc:
        logger.warning("Could not load telemetry snapshot: %s", exc)
    return None


def insert_contact_message(
    *,
    name: str,
    organization: str,
    email: str,
    intent: str,
    message: str,
    ip_hash: str,
    created_at: str,
    db_path: Optional[str] = None,
) -> int:
    with get_db(db_path) as conn:
        cur = conn.execute(
            """
            INSERT INTO contact_messages (name, organization, email, intent, message, ip_hash, notified, created_at)
            VALUES (?, ?, ?, ?, ?, ?, 0, ?)
            """,
            (name, organization, email, intent, message, ip_hash, created_at),
        )
        return int(cur.lastrowid)


def mark_message_notified(msg_id: int, db_path: Optional[str] = None) -> None:
    with get_db(db_path) as conn:
        conn.execute("UPDATE contact_messages SET notified = 1 WHERE id = ?", (msg_id,))


def list_contact_messages(limit: int = 50, db_path: Optional[str] = None) -> List[Dict[str, Any]]:
    safe_limit = max(1, min(limit, 200))
    with get_db(db_path) as conn:
        rows = conn.execute(
            """
            SELECT id, name, organization, email, intent, message, notified, created_at
            FROM contact_messages
            ORDER BY id DESC
            LIMIT ?
            """,
            (safe_limit,),
        ).fetchall()
    return [dict(r) for r in rows]


def log_chat_turn(prompt_preview: str, provider: str, db_path: Optional[str] = None) -> None:
    try:
        with get_db(db_path) as conn:
            conn.execute(
                "INSERT INTO chat_logs (prompt_preview, provider, created_at) VALUES (?, ?, ?)",
                (prompt_preview[:140], provider, datetime.now(timezone.utc).isoformat()),
            )
    except Exception:
        pass
