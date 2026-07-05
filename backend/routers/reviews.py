from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from sqlalchemy.orm import selectinload
from typing import Optional
from db.database import get_db
from models import PullRequest, Review, ReviewIssue, Repository
from models.schemas import PROut, PRDetailOut, ReviewOut, TriggerReviewIn
from services.review_service import run_review

router = APIRouter(prefix="/api/reviews", tags=["reviews"])


@router.get("/prs", response_model=list[PROut])
async def list_prs(
    skip: int = 0,
    limit: int = 20,
    user_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db)
):
    query = (
        select(PullRequest)
        .options(selectinload(PullRequest.repository))
        .order_by(desc(PullRequest.updated_at))
        .offset(skip).limit(limit)
    )
    # Filter by user_id if provided
    if user_id:
        query = query.where(PullRequest.user_id == user_id)

    result = await db.execute(query)
    prs = result.scalars().all()
    out = []
    for pr in prs:
        data = PROut.model_validate(pr, from_attributes=True)
        data.repo_name = pr.repository.full_name if pr.repository else ""
        out.append(data)
    return out


@router.get("/prs/{pr_id}", response_model=PRDetailOut)
async def get_pr(
    pr_id: int,
    user_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db)
):
    query = (
        select(PullRequest)
        .options(
            selectinload(PullRequest.repository),
            selectinload(PullRequest.reviews).selectinload(Review.issues)
        )
        .where(PullRequest.id == pr_id)
    )
    # Only show PR if it belongs to this user
    if user_id:
        query = query.where(PullRequest.user_id == user_id)

    result = await db.execute(query)
    pr = result.scalar_one_or_none()
    if not pr:
        raise HTTPException(status_code=404, detail="PR not found")

    data = PRDetailOut.model_validate(pr, from_attributes=True)
    data.repo_name = pr.repository.full_name if pr.repository else ""
    data.reviews = [ReviewOut.model_validate(r, from_attributes=True) for r in pr.reviews]
    return data


@router.post("/trigger")
async def trigger_review(
    payload: TriggerReviewIn,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    background_tasks.add_task(run_review, db, payload.repo, payload.pr_number, payload.user_id)
    return {"message": f"Review triggered for PR #{payload.pr_number} in {payload.repo}"}


@router.post("/trigger/sync")
async def trigger_review_sync(
    payload: TriggerReviewIn,
    db: AsyncSession = Depends(get_db)
):
    try:
        result = await run_review(db, payload.repo, payload.pr_number, payload.user_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))