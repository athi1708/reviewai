from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from sqlalchemy.orm import selectinload
from db.database import get_db
from models import PullRequest, Review, ReviewIssue, Repository
from models.schemas import PROut, PRDetailOut, ReviewOut, TriggerReviewIn
from services.review_service import run_review

router = APIRouter(prefix="/api/reviews", tags=["reviews"])


@router.get("/prs", response_model=list[PROut])
async def list_prs(
    skip: int = 0,
    limit: int = 20,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(PullRequest)
        .options(selectinload(PullRequest.repository))
        .order_by(desc(PullRequest.updated_at))
        .offset(skip).limit(limit)
    )
    prs = result.scalars().all()
    out = []
    for pr in prs:
        data = PROut.model_validate(pr)
        data.repo_name = pr.repository.full_name if pr.repository else ""
        out.append(data)
    return out


@router.get("/prs/{pr_id}", response_model=PRDetailOut)
async def get_pr(pr_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(PullRequest)
        .options(
            selectinload(PullRequest.repository),
            selectinload(PullRequest.reviews).selectinload(Review.issues)
        )
        .where(PullRequest.id == pr_id)
    )
    pr = result.scalar_one_or_none()
    if not pr:
        raise HTTPException(status_code=404, detail="PR not found")

    data = PRDetailOut.model_validate(pr)
    data.repo_name = pr.repository.full_name if pr.repository else ""
    data.reviews = [ReviewOut.model_validate(r) for r in pr.reviews]
    return data


@router.post("/trigger")
async def trigger_review(
    payload: TriggerReviewIn,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    """Manually trigger an AI review for a PR."""
    background_tasks.add_task(run_review, db, payload.repo, payload.pr_number)
    return {"message": f"Review triggered for PR #{payload.pr_number} in {payload.repo}"}


@router.post("/trigger/sync")
async def trigger_review_sync(
    payload: TriggerReviewIn,
    db: AsyncSession = Depends(get_db)
):
    """Synchronously trigger a review and return results (useful for testing)."""
    try:
        result = await run_review(db, payload.repo, payload.pr_number)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
