from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, case
from db.database import get_db
from models import PullRequest, Review, ReviewIssue, Repository
from models.schemas import AnalyticsSummary, TrendPoint, IssueDistribution
from datetime import datetime, timedelta, timezone

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/summary", response_model=AnalyticsSummary)
async def get_summary(db: AsyncSession = Depends(get_db)):
    total_prs = (await db.execute(select(func.count(PullRequest.id)))).scalar() or 0
    total_reviews = (await db.execute(select(func.count(Review.id)))).scalar() or 0
    total_issues = (await db.execute(select(func.count(ReviewIssue.id)))).scalar() or 0

    high = (await db.execute(select(func.count(ReviewIssue.id)).where(ReviewIssue.severity == "high"))).scalar() or 0
    medium = (await db.execute(select(func.count(ReviewIssue.id)).where(ReviewIssue.severity == "medium"))).scalar() or 0
    low = (await db.execute(select(func.count(ReviewIssue.id)).where(ReviewIssue.severity == "low"))).scalar() or 0

    approved = (await db.execute(select(func.count(Review.id)).where(Review.verdict == "approved"))).scalar() or 0
    changes = (await db.execute(select(func.count(Review.id)).where(Review.verdict == "changes"))).scalar() or 0
    critical = (await db.execute(select(func.count(Review.id)).where(Review.verdict == "critical"))).scalar() or 0

    return AnalyticsSummary(
        total_prs=total_prs,
        total_reviews=total_reviews,
        total_issues=total_issues,
        high_severity=high,
        medium_severity=medium,
        low_severity=low,
        approved_count=approved,
        changes_count=changes,
        critical_count=critical,
    )


@router.get("/trends", response_model=list[TrendPoint])
async def get_trends(days: int = 14, db: AsyncSession = Depends(get_db)):
    """Return daily review counts for the last N days."""
    points = []
    now = datetime.now(timezone.utc)
    for i in range(days - 1, -1, -1):
        day = now - timedelta(days=i)
        start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        end = start + timedelta(days=1)

        reviews = (await db.execute(
            select(func.count(Review.id)).where(Review.created_at >= start, Review.created_at < end)
        )).scalar() or 0

        bugs = (await db.execute(
            select(func.count(ReviewIssue.id))
            .join(Review, ReviewIssue.review_id == Review.id)
            .where(ReviewIssue.issue_type == "bug", Review.created_at >= start, Review.created_at < end)
        )).scalar() or 0

        security = (await db.execute(
            select(func.count(ReviewIssue.id))
            .join(Review, ReviewIssue.review_id == Review.id)
            .where(ReviewIssue.issue_type == "security", Review.created_at >= start, Review.created_at < end)
        )).scalar() or 0

        points.append(TrendPoint(
            date=day.strftime("%b %d").replace(" 0", " "),
            reviews=reviews,
            bugs=bugs,
            security=security,
        ))
    return points


@router.get("/distribution", response_model=list[IssueDistribution])
async def get_distribution(db: AsyncSession = Depends(get_db)):
    """Issue count by type."""
    colors = {
        "bug": "#f59e0b",
        "security": "#ef4444",
        "performance": "#4f46e5",
        "style": "#8b5cf6",
        "docs": "#10b981",
    }
    results = await db.execute(
        select(ReviewIssue.issue_type, func.count(ReviewIssue.id))
        .group_by(ReviewIssue.issue_type)
    )
    rows = results.all()
    total = sum(r[1] for r in rows) or 1
    return [
        IssueDistribution(
            name=row[0].capitalize(),
            value=round((row[1] / total) * 100),
            color=colors.get(row[0], "#94a3b8")
        )
        for row in rows
    ]


@router.get("/repos")
async def get_repo_health(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Repository))
    repos = result.scalars().all()
    return [
        {
            "id": r.id,
            "name": r.name,
            "full_name": r.full_name,
            "branch": r.branch,
            "health_score": r.health_score,
            "updated_at": r.updated_at.isoformat(),
        }
        for r in repos
    ]
