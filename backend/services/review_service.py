from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from models import Repository, PullRequest, Review, ReviewIssue, PRStatus, ReviewVerdict, IssueSeverity, IssueType
from services.groq_reviewer import review_diff, review_pr_summary
from services.github_service import (
    get_pr_files, get_pr_details, get_repo_info,
    post_pr_comment, format_review_comment
)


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


async def run_review(db: AsyncSession, repo_full_name: str, pr_number: int) -> dict:
    """
    Full pipeline:
    1. Fetch PR details + files from GitHub
    2. Run Groq review on each file
    3. Save results to DB
    4. Post comment to GitHub
    5. Return summary
    """
    # Get or create repo
    repo = await get_or_create_repo(db, repo_full_name)

    # Fetch PR details
    pr_details = await get_pr_details(repo_full_name, pr_number)

    # Check if PR already exists
    result = await db.execute(
        select(PullRequest).where(
            PullRequest.repo_id == repo.id,
            PullRequest.pr_number == pr_number
        )
    )
    pr_obj = result.scalar_one_or_none()
    if not pr_obj:
        pr_obj = PullRequest(
            pr_number=pr_number,
            title=pr_details["title"],
            author=pr_details["author"],
            author_avatar=pr_details.get("author_avatar", ""),
            repo_id=repo.id,
            status=PRStatus(pr_details["status"]) if pr_details["status"] in PRStatus.__members__ else PRStatus.open,
            lines_added=pr_details["lines_added"],
            lines_removed=pr_details["lines_removed"],
        )
        db.add(pr_obj)
        await db.flush()

    # Fetch changed files
    files = await get_pr_files(repo_full_name, pr_number)
    if not files:
        return {"message": "No reviewable files found", "pr_id": pr_obj.id}

    all_reviews = []

    for file in files:
        # Run AI review
        result_data = await review_diff(file["filename"], file["patch"])

        verdict_str = result_data.get("verdict", "approved")
        verdict = ReviewVerdict(verdict_str) if verdict_str in ReviewVerdict.__members__ else ReviewVerdict.approved

        # Save review
        review_obj = Review(
            pr_id=pr_obj.id,
            filename=file["filename"],
            verdict=verdict,
            summary=result_data.get("summary", ""),
            confidence=result_data.get("confidence", 90),
        )
        db.add(review_obj)
        await db.flush()

        # Save issues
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

        # Post comment to GitHub
        comment_body = format_review_comment(
            file["filename"],
            verdict_str,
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

    await db.commit()

    return {
        "pr_id": pr_obj.id,
        "pr_number": pr_number,
        "repo": repo_full_name,
        "files_reviewed": len(all_reviews),
        "reviews": all_reviews,
    }
