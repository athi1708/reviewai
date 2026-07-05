from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from models import Notification, NotificationType


async def create_notification(
    db: AsyncSession,
    type: str,
    title: str,
    body: str,
    repo: str = "",
    pr_number: int = 0,
    user_id: Optional[int] = None,
):
    notif = Notification(
        user_id=user_id,
        type=NotificationType(type) if type in [e.value for e in NotificationType] else NotificationType.ai_review,
        title=title,
        body=body,
        repo=repo,
        pr_number=pr_number,
        read=False,
    )
    db.add(notif)
    await db.flush()
    return notif


async def create_review_notifications(
    db: AsyncSession,
    repo: str,
    pr_number: int,
    pr_title: str,
    all_reviews: list[dict],
    user_id: Optional[int] = None,
):
    total_issues = sum(len(r.get("issues", [])) for r in all_reviews)
    high_issues = sum(1 for r in all_reviews for issue in r.get("issues", []) if issue.get("severity") == "high")
    security_issues = sum(1 for r in all_reviews for issue in r.get("issues", []) if issue.get("type") == "security")
    critical_reviews = [r for r in all_reviews if r.get("verdict") == "critical"]
    files_count = len(all_reviews)

    # Always create AI review complete notification
    await create_notification(
        db, "ai",
        title="AI Review Complete",
        body=f"ReviewAI reviewed {files_count} file{'s' if files_count > 1 else ''} in PR #{pr_number} — {pr_title[:60]}. {total_issues} issue{'s' if total_issues != 1 else ''} found.",
        repo=repo, pr_number=pr_number, user_id=user_id,
    )

    # Security issues
    if security_issues > 0:
        await create_notification(
            db, "security",
            title=f"Security Issue{'s' if security_issues > 1 else ''} Detected",
            body=f"{security_issues} security vulnerability found in PR #{pr_number} — {pr_title[:60]}.",
            repo=repo, pr_number=pr_number, user_id=user_id,
        )

    # High severity warning
    if high_issues > 0 and security_issues == 0:
        await create_notification(
            db, "warning",
            title="High Severity Issues Found",
            body=f"{high_issues} high severity issue{'s' if high_issues > 1 else ''} in PR #{pr_number} — {pr_title[:60]}.",
            repo=repo, pr_number=pr_number, user_id=user_id,
        )

    # Critical verdict
    if critical_reviews:
        filenames = ", ".join(r["filename"] for r in critical_reviews[:2])
        await create_notification(
            db, "security",
            title="Critical Review Verdict",
            body=f"Critical issues in {filenames} — PR #{pr_number} should not be merged.",
            repo=repo, pr_number=pr_number, user_id=user_id,
        )

    # All approved
    if all(r.get("verdict") == "approved" for r in all_reviews) and all_reviews:
        await create_notification(
            db, "approved",
            title="PR Looks Good!",
            body=f"All {files_count} file{'s' if files_count > 1 else ''} in PR #{pr_number} — {pr_title[:60]} passed AI review.",
            repo=repo, pr_number=pr_number, user_id=user_id,
        )