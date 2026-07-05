from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
from models import Repository, PullRequest, Review, ReviewIssue, PRStatus, ReviewVerdict, IssueSeverity, IssueType
from services.groq_reviewer import review_diff
from services.github_service import (
    get_pr_files, get_pr_details, get_repo_info,
    post_pr_comment, format_review_comment
)
from services.notification_service import create_review_notifications


async def get_or_create_repo(db: AsyncSession, repo_full_name: str) -> Repository:
    result = await db.execute(select(Repository).where(Repository.full_name == repo_full_name))
    repo = result.scalar_one_or_none()
    if not repo:
        info = await get_repo_info(repo_full_name)
        repo = Repository(
            name=info["name"],
            full_name=info["full_name"],
            branch=info["default_branch"],
        )
        db.add(repo)
        await db.flush()
    return repo


async def run_review(db: AsyncSession, repo_full_name: str, pr_number: int, user_id: Optional[int] = None) -> dict:
    repo = await get_or_create_repo(db, repo_full_name)
    pr_details = await get_pr_details(repo_full_name, pr_number)

    # Check if PR exists for this user
    query = select(PullRequest).where(
        PullRequest.repo_id == repo.id,
        PullRequest.pr_number == pr_number
    )
    if user_id:
        query = query.where(PullRequest.user_id == user_id)

    result = await db.execute(query)
    pr_obj = result.scalar_one_or_none()

    if not pr_obj:
        pr_obj = PullRequest(
            pr_number=pr_number,
            title=pr_details["title"],
            author=pr_details["author"],
            author_avatar=pr_details.get("author_avatar", ""),
            repo_id=repo.id,
            user_id=user_id,  # ← link PR to user
            status=PRStatus(pr_details["status"]) if pr_details["status"] in PRStatus.__members__ else PRStatus.open,
            lines_added=pr_details["lines_added"],
            lines_removed=pr_details["lines_removed"],
        )
        db.add(pr_obj)
        await db.flush()

    files = await get_pr_files(repo_full_name, pr_number)
    if not files:
        return {"message": "No reviewable files found", "pr_id": pr_obj.id}

    all_reviews = []

    for file in files:
        result_data = await review_diff(file["filename"], file["patch"])
        verdict_str = result_data.get("verdict", "approved")
        verdict = ReviewVerdict(verdict_str) if verdict_str in ReviewVerdict.__members__ else ReviewVerdict.approved

        review_obj = Review(
            pr_id=pr_obj.id,
            filename=file["filename"],
            verdict=verdict,
            summary=result_data.get("summary", ""),
            confidence=result_data.get("confidence", 90),
        )
        db.add(review_obj)
        await db.flush()

        for issue in result_data.get("issues", []):
            sev = issue.get("severity", "medium")
            itype = issue.get("type", "bug")
            db.add(ReviewIssue(
                review_id=review_obj.id,
                issue_type=IssueType(itype) if itype in IssueType.__members__ else IssueType.bug,
                severity=IssueSeverity(sev) if sev in IssueSeverity.__members__ else IssueSeverity.medium,
                message=issue.get("message", ""),
                line_number=str(issue.get("line", "")),
                suggestion=issue.get("suggestion", ""),
            ))

        comment_body = format_review_comment(
            file["filename"], verdict_str,
            result_data.get("issues", []),
            result_data.get("summary", ""),
        )
        await post_pr_comment(repo_full_name, pr_number, comment_body)

        all_reviews.append({
            "filename": file["filename"],
            "verdict": verdict_str,
            "summary": result_data.get("summary", ""),
            "issues": result_data.get("issues", []),
        })

    # Create notifications linked to this user
    await create_review_notifications(
        db, repo=repo_full_name, pr_number=pr_number,
        pr_title=pr_details["title"], all_reviews=all_reviews,
        user_id=user_id,
    )

    await db.commit()

    return {
        "pr_id": pr_obj.id,
        "pr_number": pr_number,
        "repo": repo_full_name,
        "files_reviewed": len(all_reviews),
        "reviews": all_reviews,
    }