"""CORS-free live multi-platform coding telemetry aggregator."""

from __future__ import annotations

import asyncio
import copy
import json
import logging
import time
from collections import defaultdict
from datetime import datetime, timezone
from typing import Any, Dict

import httpx

from app.config import settings
from app.database import load_telemetry_snapshot, save_telemetry_snapshot

logger = logging.getLogger("portfolio.backend.telemetry")

VERIFIED_BASELINE: Dict[str, Any] = {
    "launchpad": {
        "handle": "prakhar",
        "solved": 297,
        "available": 1533,
        "active_days": 42,
        "breakdown": {"easy": 139, "medium": 124, "hard": 34},
        "source": "verified_snapshot",
    },
    "gfg": {
        "handle": settings.GFG_USER,
        "solved": 195,
        "coding_score": 701,
        "submissions_2026": 262,
        "breakdown": {"school": 0, "basic": 17, "easy": 52, "medium": 103, "hard": 23},
        "source": "verified_screenshot",
    },
    "leetcode": {
        "handle": settings.LEETCODE_USER,
        "solved": 124,
        "rating": 1434,
        "peak_rating": 1459,
        "breakdown": {"easy": 56, "medium": 58, "hard": 10},
        "source": "verified_baseline",
    },
    "codeforces": {
        "handle": settings.CODEFORCES_USER,
        "solved": 45,
        "rating": 0,
        "max_rating": 0,
        "rank": "unrated",
        "source": "verified_baseline",
    },
    "github": {
        "handle": settings.GITHUB_USER,
        "public_repos": 18,
        "followers": 5,
        "total_stars": 12,
        "languages": ["Python", "TypeScript", "C++"],
        "source": "verified_baseline",
    },
}

_telemetry_cache: Dict[str, Any] = {"data": None, "expires_at": 0.0}


def reset_telemetry_cache() -> None:
    """Clear the in-memory telemetry TTL cache."""
    _telemetry_cache["data"] = None
    _telemetry_cache["expires_at"] = 0.0


def warm_telemetry_cache_from_db() -> bool:
    """Load persisted telemetry snapshot into memory on startup."""
    snap = load_telemetry_snapshot()
    if snap:
        _telemetry_cache["data"] = snap
        _telemetry_cache["expires_at"] = time.monotonic() + 120
        logger.info("Loaded persisted telemetry snapshot into warm cache.")
        return True
    return False


async def fetch_codeforces(client: httpx.AsyncClient) -> Dict[str, Any]:
    """Fetch live Codeforces user info, solved count, and 2026 daily submissions."""
    base = copy.deepcopy(VERIFIED_BASELINE["codeforces"])
    calendar: Dict[str, int] = defaultdict(int)
    try:
        info_r, status_r = await asyncio.gather(
            client.get(f"https://codeforces.com/api/user.info?handles={settings.CODEFORCES_USER}"),
            client.get(f"https://codeforces.com/api/user.status?handle={settings.CODEFORCES_USER}&from=1&count=1000"),
        )
        if info_r.status_code == 200:
            data = info_r.json()
            if data.get("status") == "OK" and data.get("result"):
                u = data["result"][0]
                base["rating"] = u.get("rating", 0)
                base["max_rating"] = u.get("maxRating", 0)
                base["rank"] = u.get("rank", "unrated")
                base["source"] = "live_api"
        if status_r.status_code == 200:
            sdata = status_r.json()
            if sdata.get("status") == "OK":
                solved_keys = set()
                for sub in sdata.get("result", []):
                    ts = sub.get("creationTimeSeconds")
                    if ts:
                        dt = datetime.fromtimestamp(ts, tz=timezone.utc)
                        if dt.year == 2026:
                            calendar[dt.strftime("%Y-%m-%d")] += 1
                    if sub.get("verdict") == "OK":
                        prob = sub.get("problem", {})
                        solved_keys.add(f"{prob.get('contestId')}-{prob.get('index')}-{prob.get('name')}")
                if solved_keys:
                    base["solved"] = len(solved_keys)
                    base["source"] = "live_api"
    except Exception as exc:
        logger.debug("Codeforces live fetch fallback: %s", exc)
    base["calendar_2026"] = dict(calendar)
    return base


async def fetch_leetcode(client: httpx.AsyncClient) -> Dict[str, Any]:
    """Fetch live LeetCode solved stats, rating, and submission calendar via GraphQL."""
    base = copy.deepcopy(VERIFIED_BASELINE["leetcode"])
    calendar: Dict[str, int] = defaultdict(int)
    query = """
    query userProfile($username: String!) {
      matchedUser(username: $username) {
        submitStatsGlobal {
          acSubmissionNum { difficulty count }
        }
        userCalendar(year: 2026) {
          submissionCalendar
          totalActiveDays
        }
      }
      userContestRanking(username: $username) {
        rating
        attendedContestsCount
        globalRanking
      }
    }
    """
    try:
        res = await client.post(
            "https://leetcode.com/graphql",
            json={"query": query, "variables": {"username": settings.LEETCODE_USER}},
            headers={
                "Content-Type": "application/json",
                "Referer": f"https://leetcode.com/u/{settings.LEETCODE_USER}/",
                "User-Agent": "Mozilla/5.0",
            },
        )
        if res.status_code == 200:
            payload = res.json().get("data", {})
            user = payload.get("matchedUser")
            if user:
                ac_list = user.get("submitStatsGlobal", {}).get("acSubmissionNum", [])
                breakdown = {}
                for item in ac_list:
                    diff = item.get("difficulty", "").lower()
                    cnt = int(item.get("count", 0))
                    if diff == "all" and cnt > 0:
                        base["solved"] = max(base["solved"], cnt)
                    elif diff in ("easy", "medium", "hard"):
                        breakdown[diff] = cnt
                if breakdown:
                    base["breakdown"] = breakdown
                cal_raw = (user.get("userCalendar") or {}).get("submissionCalendar")
                if cal_raw:
                    parsed = json.loads(cal_raw)
                    for ts_str, count in parsed.items():
                        dt = datetime.fromtimestamp(int(ts_str), tz=timezone.utc)
                        if dt.year == 2026:
                            calendar[dt.strftime("%Y-%m-%d")] += int(count)
                base["source"] = "live_graphql"
            ranking = payload.get("userContestRanking")
            if ranking and ranking.get("rating"):
                base["rating"] = round(float(ranking["rating"]))
                base["peak_rating"] = max(base["peak_rating"], base["rating"])
    except Exception as exc:
        logger.debug("LeetCode GraphQL fallback: %s", exc)
    base["calendar_2026"] = dict(calendar)
    return base


async def fetch_github(client: httpx.AsyncClient) -> Dict[str, Any]:
    """Fetch live GitHub profile, repo count, stars, languages, and recent 2026 commits."""
    base = copy.deepcopy(VERIFIED_BASELINE["github"])
    calendar: Dict[str, int] = defaultdict(int)
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "PrakharPortfolio/1.0"}
    if settings.GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {settings.GITHUB_TOKEN}"
    try:
        u_r, r_r, e_r = await asyncio.gather(
            client.get(f"https://api.github.com/users/{settings.GITHUB_USER}", headers=headers),
            client.get(f"https://api.github.com/users/{settings.GITHUB_USER}/repos?per_page=100", headers=headers),
            client.get(f"https://api.github.com/users/{settings.GITHUB_USER}/events/public?per_page=100", headers=headers),
        )
        if u_r.status_code == 200:
            u = u_r.json()
            base["public_repos"] = u.get("public_repos", base["public_repos"])
            base["followers"] = u.get("followers", base["followers"])
            base["source"] = "live_api"
        if r_r.status_code == 200:
            repos = r_r.json()
            if isinstance(repos, list):
                base["total_stars"] = sum(int(r.get("stargazers_count", 0)) for r in repos)
                lang_counts: Dict[str, int] = defaultdict(int)
                for repo in repos:
                    lang = repo.get("language")
                    if lang:
                        lang_counts[lang] += 1
                if lang_counts:
                    base["languages"] = [
                        lang for lang, _ in sorted(lang_counts.items(), key=lambda kv: kv[1], reverse=True)[:4]
                    ]
                base["featured_repos"] = [
                    {
                        "name": r.get("name"),
                        "stars": r.get("stargazers_count", 0),
                        "language": r.get("language"),
                        "updated_at": r.get("updated_at"),
                    }
                    for r in repos[:12]
                ]
        if e_r.status_code == 200:
            events = e_r.json()
            if isinstance(events, list):
                for ev in events:
                    created = ev.get("created_at", "")
                    if created.startswith("2026-"):
                        day = created[:10]
                        commits = len(ev.get("payload", {}).get("commits", [])) or 1
                        calendar[day] += commits
    except Exception as exc:
        logger.debug("GitHub live fetch fallback: %s", exc)
    base["calendar_2026"] = dict(calendar)
    return base


async def fetch_gfg(client: httpx.AsyncClient) -> Dict[str, Any]:
    """Attempt live GeeksforGeeks fetch; always preserve verified screenshot baseline."""
    base = copy.deepcopy(VERIFIED_BASELINE["gfg"])
    try:
        res = await client.get(
            f"https://geeks-for-geeks-api.vercel.app/{settings.GFG_USER}",
            headers={"User-Agent": "PrakharPortfolio/1.0"},
        )
        if res.status_code == 200:
            data = res.json()
            info = data.get("info", {})
            solved = info.get("totalProblemsSolved")
            score = info.get("codingScore")
            if isinstance(solved, int) and solved >= base["solved"]:
                base["solved"] = solved
                base["source"] = "live_api"
            if isinstance(score, int) and score >= base["coding_score"]:
                base["coding_score"] = score
    except Exception as exc:
        logger.debug("GfG live fetch fallback: %s", exc)
    return base


async def aggregate_telemetry(force_refresh: bool = False) -> Dict[str, Any]:
    """Fetch, merge, cache, and persist multi-platform coding telemetry."""
    now = time.monotonic()
    if not force_refresh and _telemetry_cache["data"] and now < _telemetry_cache["expires_at"]:
        return {**_telemetry_cache["data"], "cached": True}

    async with httpx.AsyncClient(timeout=httpx.Timeout(6.5)) as client:
        cf, lc, gh, gfg = await asyncio.gather(
            fetch_codeforces(client),
            fetch_leetcode(client),
            fetch_github(client),
            fetch_gfg(client),
        )

    launchpad = copy.deepcopy(VERIFIED_BASELINE["launchpad"])

    unified_calendar: Dict[str, Dict[str, int]] = defaultdict(
        lambda: {"codeforces": 0, "leetcode": 0, "github": 0, "total": 0}
    )
    for platform_key, pdata in (("codeforces", cf), ("leetcode", lc), ("github", gh)):
        for day, count in pdata.get("calendar_2026", {}).items():
            unified_calendar[day][platform_key] += int(count)
            unified_calendar[day]["total"] += int(count)

    total_dsa = (
        int(launchpad["solved"])
        + int(gfg["solved"])
        + int(lc["solved"])
        + int(cf["solved"])
    )
    live_subs = sum(v["total"] for v in unified_calendar.values())

    payload = {
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "cached": False,
        "summary": {
            "total_dsa_solved": total_dsa,
            "total_2026_submissions": int(gfg["submissions_2026"]) + live_subs,
            "total_active_days": max(int(launchpad["active_days"]), len(unified_calendar)),
        },
        "platforms": {
            "launchpad": launchpad,
            "gfg": gfg,
            "leetcode": lc,
            "codeforces": cf,
            "github": gh,
        },
        "unified_calendar_2026": dict(unified_calendar),
    }

    _telemetry_cache["data"] = payload
    _telemetry_cache["expires_at"] = now + settings.TELEMETRY_TTL_SECONDS
    try:
        save_telemetry_snapshot(payload)
    except Exception as exc:
        logger.warning("Failed to persist telemetry snapshot: %s", exc)
    return payload
