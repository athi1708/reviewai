import httpx  # type: ignore[import]
from config import settings

BASE = "https://api.github.com"
HEADERS = {
    "Authorization": f"Bearer {settings.github_token}",
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
}

SKIP_EXTENSIONS = {".lock", ".png", ".jpg", ".jpeg", ".gif", ".svg",
                   ".ico", ".woff", ".woff2", ".ttf", ".eot", ".map"}


def should_skip(filename: str) -> bool:
    return any(filename.endswith(ext) for ext in SKIP_EXTENSIONS)


async def get_pr_files(repo_full_name: str, pr_number: int) -> list[dict]:
    """Return list of changed files with their patches."""
    async with httpx.AsyncClient(follow_redirects=True) as client:
        resp = await client.get(
            f"{BASE}/repos/{repo_full_name}/pulls/{pr_number}/files",
            headers=HEADERS,
            params={"per_page": 30},
        )
        resp.raise_for_status()
        files = resp.json()
        return [
            {"filename": f["filename"], "patch": f.get("patch", ""), "status": f["status"]}
            for f in files
            if not should_skip(f["filename"]) and f.get("patch")
        ]


async def get_pr_details(repo_full_name: str, pr_number: int) -> dict:
    """Fetch PR metadata."""
    async with httpx.AsyncClient(follow_redirects=True) as client:
        resp = await client.get(
            f"{BASE}/repos/{repo_full_name}/pulls/{pr_number}",
            headers=HEADERS,
        )
        resp.raise_for_status()
        data = resp.json()
        return {
            "title": data["title"],
            "author": data["user"]["login"],
            "author_avatar": data["user"]["avatar_url"],
            "status": data["state"],
            "lines_added": data.get("additions", 0),
            "lines_removed": data.get("deletions", 0),
            "head_sha": data["head"]["sha"],
            "base_branch": data["base"]["ref"],
        }


async def post_pr_comment(repo_full_name: str, pr_number: int, body: str) -> None:
    """Post a general comment on the PR."""
    async with httpx.AsyncClient(follow_redirects=True) as client:
        await client.post(
            f"{BASE}/repos/{repo_full_name}/issues/{pr_number}/comments",
            headers=HEADERS,
            json={"body": body},
        )


async def post_review_comment(
    repo_full_name: str, pr_number: int,
    commit_sha: str, path: str, line: int, body: str
) -> None:
    """Post an inline review comment on a specific line."""
    async with httpx.AsyncClient(follow_redirects=True) as client:
        await client.post(
            f"{BASE}/repos/{repo_full_name}/pulls/{pr_number}/comments",
            headers=HEADERS,
            json={
                "body": body,
                "commit_id": commit_sha,
                "path": path,
                "line": line,
                "side": "RIGHT",
            },
        )


async def get_repo_info(repo_full_name: str) -> dict:
    """Fetch basic repo metadata."""
    async with httpx.AsyncClient(follow_redirects=True) as client:
        resp = await client.get(f"{BASE}/repos/{repo_full_name}", headers=HEADERS)
        resp.raise_for_status()
        data = resp.json()
        return {
            "name": data["name"],
            "full_name": data["full_name"],
            "default_branch": data["default_branch"],
        }


def format_review_comment(filename: str, verdict: str, issues: list[dict], summary: str) -> str:
    """Format a markdown comment body for GitHub."""
    emoji = {"approved": "✅", "changes": "⚠️", "critical": "🚨"}.get(verdict, "🔍")
    lines = [f"## {emoji} ReviewAI — `{filename}`", f"> {summary}", ""]
    if issues:
        for issue in issues:
            sev = issue.get("severity", "").upper()
            itype = issue.get("type", "").capitalize()
            msg = issue.get("message", "")
            line = issue.get("line", "")
            sug = issue.get("suggestion", "")
            loc = f" (line {line})" if line else ""
            lines.append(f"**[{sev}] {itype}{loc}** — {msg}")
            if sug:
                lines.append(f"  > 💡 Suggestion: `{sug}`")
            lines.append("")
    else:
        lines.append("No issues found. Code looks good! 🎉")
    lines.append("---")
    lines.append("*Powered by ReviewAI + Groq LLaMA 3*")
    return "\n".join(lines)
