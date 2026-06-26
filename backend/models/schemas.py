from pydantic import BaseModel
from datetime import datetime
from typing import Optional


# ── Repo ──────────────────────────────────────────────
class RepoOut(BaseModel):
    id: int
    name: str
    full_name: str
    branch: str
    health_score: int
    updated_at: datetime

    class Config:
        from_attributes = True


# ── PR ────────────────────────────────────────────────
class PROut(BaseModel):
    id: int
    pr_number: int
    title: str
    author: str
    author_avatar: str
    status: str
    lines_added: int
    lines_removed: int
    created_at: datetime
    updated_at: datetime
    repo_name: Optional[str] = None

    class Config:
        from_attributes = True


# ── Review ────────────────────────────────────────────
class IssueOut(BaseModel):
    id: int
    issue_type: str
    severity: str
    message: str
    line_number: str
    suggestion: str

    class Config:
        from_attributes = True


class ReviewOut(BaseModel):
    id: int
    filename: str
    verdict: str
    summary: str
    confidence: int
    created_at: datetime
    issues: list[IssueOut] = []

    class Config:
        from_attributes = True


class PRDetailOut(BaseModel):
    id: int
    pr_number: int
    title: str
    author: str
    author_avatar: str
    status: str
    lines_added: int
    lines_removed: int
    created_at: datetime
    repo_name: str
    reviews: list[ReviewOut] = []

    class Config:
        from_attributes = True


# ── Trigger ───────────────────────────────────────────
class TriggerReviewIn(BaseModel):
    repo: str          # e.g. "owner/repo-name"
    pr_number: int


# ── Analytics ─────────────────────────────────────────
class AnalyticsSummary(BaseModel):
    total_prs: int
    total_reviews: int
    total_issues: int
    high_severity: int
    medium_severity: int
    low_severity: int
    approved_count: int
    changes_count: int
    critical_count: int


class TrendPoint(BaseModel):
    date: str
    reviews: int
    bugs: int
    security: int


class IssueDistribution(BaseModel):
    name: str
    value: int
    color: str
