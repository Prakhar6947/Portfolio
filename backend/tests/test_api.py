"""Pytest suite for Prakhar Gupta's Portfolio FastAPI backend."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import create_app
from app.rate_limit import chat_limiter, contact_limiter
from app.telemetry import reset_telemetry_cache


@pytest.fixture()
def client(tmp_path, monkeypatch):
    db_file = tmp_path / "test_portfolio.db"
    monkeypatch.setattr(settings, "DB_PATH", str(db_file))
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
    monkeypatch.setattr(settings, "ADMIN_API_KEY", "super-secret-admin-key")
    monkeypatch.setattr(settings, "SMTP_HOST", "")
    monkeypatch.setattr(settings, "WEBHOOK_URL", "")
    chat_limiter.reset()
    contact_limiter.reset()
    reset_telemetry_cache()

    app = create_app()
    with TestClient(app) as tc:
        yield tc


def test_health_and_probes(client: TestClient):
    assert client.get("/live").json() == {"status": "alive"}
    assert client.get("/ready").json() == {"status": "ready"}
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["gemini_configured"] is False


def test_portfolio_endpoint(client: TestClient):
    res = client.get("/api/portfolio")
    assert res.status_code == 200
    data = res.json()
    assert data["profile"]["name"] == "Prakhar Gupta"
    assert len(data["projects"]) == 7


def test_telemetry_aggregation_and_cache(client: TestClient, monkeypatch):
    async def mock_cf(_client):
        return {
            "handle": "Prakhar_Gupta_8081",
            "solved": 52,
            "rating": 1120,
            "max_rating": 1180,
            "rank": "newbie",
            "source": "live_api",
            "calendar_2026": {"2026-03-14": 3},
        }

    async def mock_lc(_client):
        return {
            "handle": "80_Prakhar_Gupta_81",
            "solved": 130,
            "rating": 1440,
            "peak_rating": 1459,
            "breakdown": {"easy": 58, "medium": 60, "hard": 12},
            "source": "live_graphql",
            "calendar_2026": {"2026-03-14": 2},
        }

    async def mock_gh(_client):
        return {
            "handle": "Prakhar6947",
            "public_repos": 20,
            "followers": 8,
            "total_stars": 15,
            "languages": ["Python", "TypeScript"],
            "source": "live_api",
            "calendar_2026": {"2026-03-15": 4},
        }

    async def mock_gfg(_client):
        return {
            "handle": "prakhargubdk2",
            "solved": 195,
            "coding_score": 701,
            "submissions_2026": 262,
            "breakdown": {"school": 0, "basic": 17, "easy": 52, "medium": 103, "hard": 23},
            "source": "verified_screenshot",
        }

    monkeypatch.setattr("app.telemetry.fetch_codeforces", mock_cf)
    monkeypatch.setattr("app.telemetry.fetch_leetcode", mock_lc)
    monkeypatch.setattr("app.telemetry.fetch_github", mock_gh)
    monkeypatch.setattr("app.telemetry.fetch_gfg", mock_gfg)

    first = client.get("/api/telemetry")
    assert first.status_code == 200
    d1 = first.json()
    assert d1["cached"] is False
    # 297 (Launchpad) + 195 (GfG) + 130 (LC) + 52 (CF)
    assert d1["summary"]["total_dsa_solved"] == 674
    assert d1["unified_calendar_2026"]["2026-03-14"]["total"] == 5

    second = client.get("/api/telemetry")
    assert second.status_code == 200
    assert second.json()["cached"] is True

    refreshed = client.get("/api/telemetry?refresh=true")
    assert refreshed.status_code == 200
    assert refreshed.json()["cached"] is False


def test_chat_and_polish_fallback(client: TestClient):
    chat_res = client.post("/api/chat", json={"message": "Tell me about ClaimGuard"})
    assert chat_res.status_code == 200
    c_data = chat_res.json()
    assert c_data["provider"] == "deterministic_fallback"
    assert "[OPEN:claimguard]" in c_data["reply"]

    polish_res = client.post(
        "/api/polish",
        json={
            "name": "Kenji Sato",
            "organization": "Tokyo AI Lab",
            "intent": "Summer 2027 Internship",
            "raw_notes": "Loved your LangGraph engine.",
        },
    )
    assert polish_res.status_code == 200
    p_data = polish_res.json()
    assert p_data["provider"] == "template_fallback"
    assert "Kenji Sato" in p_data["polished"]
    assert "Tokyo AI Lab" in p_data["polished"]


def test_contact_and_admin_messages(client: TestClient):
    bad_res = client.post(
        "/api/contact",
        json={"name": "Alice", "email": "not-an-email", "message": "Hello"},
    )
    assert bad_res.status_code == 422

    ok_res = client.post(
        "/api/contact",
        json={
            "name": "Kenji Sato",
            "organization": "Tokyo Robotics",
            "email": "kenji@example.com",
            "intent": "Japan Tech Role",
            "message": "We would love to interview you for Summer 2027.",
        },
    )
    assert ok_res.status_code == 200
    c_body = ok_res.json()
    assert c_body["status"] == "delivered"
    assert c_body["message_id"] == 1

    unauth = client.get("/api/messages")
    assert unauth.status_code == 401

    auth = client.get("/api/messages", headers={"X-Admin-Key": "super-secret-admin-key"})
    assert auth.status_code == 200
    msgs = auth.json()
    assert msgs["count"] == 1
    assert msgs["messages"][0]["name"] == "Kenji Sato"
