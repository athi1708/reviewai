import hashlib
import hmac
from fastapi import APIRouter, Request, HTTPException, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from db.database import get_db
from services.review_service import run_review
from config import settings

router = APIRouter(prefix="/api/webhook", tags=["webhook"])


def verify_signature(payload: bytes, signature: str) -> bool:
    """Verify GitHub webhook HMAC signature."""
    if not settings.github_webhook_secret:
        return True  # Skip verification in dev
    expected = "sha256=" + hmac.new(
        settings.github_webhook_secret.encode(),
        payload,
        hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


@router.post("/github")
async def github_webhook(
    request: Request,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db)
):
    payload = await request.body()
    signature = request.headers.get("X-Hub-Signature-256", "")
    event = request.headers.get("X-GitHub-Event", "")

    if not verify_signature(payload, signature):
        raise HTTPException(status_code=401, detail="Invalid webhook signature")

    if event != "pull_request":
        return {"message": f"Ignored event: {event}"}

    data = await request.json()
    action = data.get("action", "")

    # Only review on open / synchronize (new commits pushed)
    if action not in ("opened", "synchronize", "reopened"):
        return {"message": f"Ignored action: {action}"}

    repo_full_name = data["repository"]["full_name"]
    pr_number = data["pull_request"]["number"]

    background_tasks.add_task(run_review, db, repo_full_name, pr_number)

    return {
        "message": f"Review queued for PR #{pr_number} in {repo_full_name}",
        "action": action,
    }
