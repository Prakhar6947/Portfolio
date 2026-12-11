"""Pydantic request and response schemas for the portfolio API."""

from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, Field


class ChatTurn(BaseModel):
    role: str = Field(..., pattern="^(user|model)$")
    text: str = Field(..., min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1500)
    history: List[ChatTurn] = Field(default_factory=list, max_length=12)
    api_key: Optional[str] = Field(default=None, max_length=200)


class ChatResponse(BaseModel):
    reply: str
    provider: str


class PolishRequest(BaseModel):
    name: str = Field(default="a visitor", max_length=120)
    organization: str = Field(default="", max_length=160)
    intent: str = Field(default="Opportunity / Collaboration", max_length=120)
    raw_notes: str = Field(default="", max_length=2000)


class PolishResponse(BaseModel):
    polished: str
    provider: str


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    organization: str = Field(default="", max_length=160)
    email: str = Field(default="", max_length=160)
    intent: str = Field(default="Opportunity / Collaboration", max_length=120)
    message: str = Field(..., min_length=2, max_length=4000)


class ContactResponse(BaseModel):
    status: str
    message_id: int
    notified: bool
    timestamp: str
