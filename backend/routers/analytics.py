from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
from db.database import get_db
from models import PullRequest, Review, ReviewIssue, Repository
from models.schemas import AnalyticsSummary, TrendPoint, IssueDistribution
from datetime import datetime, timedelta, timezone

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/summary", response_model=AnalyticsSummary)
async def get_summary(user_id: Optional[int] = None, db: AsyncSession = Depends(get_db)):

    # Filter reviews by user's PRs
    pr_query = select(PullRequest.id)
    if user_id:
        pr_query = pr_query.where(PullRequest.user_id == user_id)
    pr_ids = [r[0] for r in (await db.execute(pr_query)).all()]

    total_prs = len(pr_ids)

    if not pr_ids:
        return AnalyticsSummary(
            total_prs=0, total_reviews=0, total_issues=0,
            high_severity=0, medium_severity=0, low_severity=0,
            approved_count=0, changes_count=0, critical_count=0
        )

    review_query = select(Review.id).where(Review.pr_id.in_(pr_ids))
    review_ids = [r[0] for r in (await db.execute(review_query)).all()]

    total_reviews = len(review_ids)
    total_issues = 0
    high = medium = low = approved = changes = critical = 0

    if review_ids:
        total_issues = (await db.execute(
            select(func.count(ReviewIssue.id)).where(ReviewIssue.review_id.in_(review_ids))
        )).scalar() or 0
        high = (await db.execute(
            select(func.count(ReviewIssue.id)).where(ReviewIssue.review_id.in_(review_ids), ReviewIssue.severity == "high")
        )).scalar() or 0
        medium = (await db.execute(
            select(func.count(ReviewIssue.id)).where(ReviewIssue.review_id.in_(review_ids), ReviewIssue.severity == "medium")
        )).scalar() or 0
        low = (await db.execute(
            select(func.count(ReviewIssue.id)).where(ReviewIssue.review_id.in_(review_ids), ReviewIssue.severity == "low")
        )).scalar() or 0
        approved = (await db.execute(
            select(func.count(Review.id)).where(Review.id.in_(review_ids), Review.verdict == "approved")
        )).scalar() or 0
        changes = (await db.execute(
            select(func.count(Review.id)).where(Review.id.in_(review_ids), Review.verdict == "changes")
        )).scalar() or 0
        critical = (await db.execute(
            select(func.count(Review.id)).where(Review.id.in_(review_ids), Review.verdict == "critical")
        )).scalar() or 0

    return AnalyticsSummary(
        total_prs=total_prs, total_reviews=total_reviews, total_issues=total_issues,
        high_severity=high, medium_severity=medium, low_severity=low,
        approved_count=approved, changes_count=changes, critical_count=critical,
    )


@router.get("/trends", response_model=list[TrendPoint])
async def get_trends(days: int = 14, user_id: Optional[int] = None, db: AsyncSession = Depends(get_db)):
    pr_query = select(PullRequest.id)
    if user_id:
        pr_query = pr_query.where(PullRequest.user_id == user_id)
    pr_ids = [r[0] for r in (await db.execute(pr_query)).all()]

    points = []
    now = datetime.now(timezone.utc)
    for i in range(days - 1, -1, -1):
        day = now - timedelta(days=i)
        start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        end = start + timedelta(days=1)

        rev_query = select(func.count(Review.id)).where(Review.created_at >= start, Review.created_at < end)
        if pr_ids:
            rev_query = rev_query.where(Review.pr_id.in_(pr_ids))
        reviews = (await db.execute(rev_query)).scalar() or 0

        bug_query = (
            select(func.count(ReviewIssue.id))
            .join(Review, ReviewIssue.review_id == Review.id)
            .where(ReviewIssue.issue_type == "bug", Review.created_at >= start, Review.created_at < end)
        )
        if pr_ids:
            bug_query = bug_query.where(Review.pr_id.in_(pr_ids))
        bugs = (await db.execute(bug_query)).scalar() or 0

        sec_query = (
            select(func.count(ReviewIssue.id))
            .join(Review, ReviewIssue.review_id == Review.id)
            .where(ReviewIssue.issue_type == "security", Review.created_at >= start, Review.created_at < end)
        )
        if pr_ids:
            sec_query = sec_query.where(Review.pr_id.in_(pr_ids))
        security = (await db.execute(sec_query)).scalar() or 0

        points.append(TrendPoint(
            date=day.strftime("%b %d").replace(" 0", " "),
            reviews=reviews, bugs=bugs, security=security,
        ))
    return points


@router.get("/distribution", response_model=list[IssueDistribution])
async def get_distribution(user_id: Optional[int] = None, db: AsyncSession = Depends(get_db)):
    colors = {
        "bug": "#f59e0b", "security": "#ef4444",
        "performance": "#4f46e5", "style": "#8b5cf6", "docs": "#10b981",
    }
    pr_query = select(PullRequest.id)
    if user_id:
        pr_query = pr_query.where(PullRequest.user_id == user_id)
    pr_ids = [r[0] for r in (await db.execute(pr_query)).all()]

    if not pr_ids:
        return []

    review_query = select(Review.id).where(Review.pr_id.in_(pr_ids))
    review_ids = [r[0] for r in (await db.execute(review_query)).all()]

    if not review_ids:
        return []

    results = await db.execute(
        select(ReviewIssue.issue_type, func.count(ReviewIssue.id))
        .where(ReviewIssue.review_id.in_(review_ids))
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
async def get_repo_health(user_id: Optional[int] = None, db: AsyncSession = Depends(get_db)):
    if user_id:
        pr_query = select(PullRequest.repo_id).where(PullRequest.user_id == user_id).distinct()
        repo_ids = [r[0] for r in (await db.execute(pr_query)).all()]
        if not repo_ids:
            return []
        result = await db.execute(select(Repository).where(Repository.id.in_(repo_ids)))
    else:
        result = await db.execute(select(Repository))

    repos = result.scalars().all()
    return [
        {
            "id": r.id, "name": r.name, "full_name": r.full_name,
            "branch": r.branch, "health_score": r.health_score,
            "updated_at": r.updated_at.isoformat(),
        }
        for r in repos
    ]