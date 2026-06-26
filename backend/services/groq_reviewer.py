import json
import re
from groq import AsyncGroq
from config import settings

client = AsyncGroq(api_key=settings.groq_api_key)

SYSTEM_PROMPT = """You are an expert code reviewer. Analyze the provided code diff and return a JSON response ONLY — no preamble, no markdown fences.

JSON schema:
{
  "verdict": "approved" | "changes" | "critical",
  "summary": "One sentence summary of the overall quality",
  "confidence": <integer 70-99>,
  "issues": [
    {
      "type": "bug" | "security" | "performance" | "style" | "docs",
      "severity": "high" | "medium" | "low",
      "message": "Clear description of the issue",
      "line": "<line number or empty string>",
      "suggestion": "Concrete fix suggestion or empty string"
    }
  ]
}

Rules:
- verdict is "critical" if any security/high-severity bug exists
- verdict is "changes" if medium issues exist
- verdict is "approved" if only low/style issues or no issues
- Return at most 5 issues, prioritize by severity
- If no issues found, return empty issues array
- ONLY return valid JSON, nothing else"""


def extract_json(text: str) -> dict:
    """Safely extract JSON from LLM response."""
    # Strip markdown fences if present
    text = re.sub(r"```(?:json)?", "", text).strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Try to find JSON object in text
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if match:
            return json.loads(match.group())
        raise ValueError("Could not parse JSON from AI response")


async def review_diff(filename: str, patch: str) -> dict:
    """
    Send a file diff to Groq and return structured review data.
    Returns dict with keys: verdict, summary, confidence, issues
    """
    if not patch.strip():
        return {"verdict": "approved", "summary": "No changes to review.", "confidence": 99, "issues": []}

    # Truncate very large diffs to avoid token limits
    if len(patch) > 6000:
        patch = patch[:6000] + "\n... (truncated)"

    response = await client.chat.completions.create(
        model=settings.groq_model,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Review this diff for `{filename}`:\n\n```diff\n{patch}\n```"}
        ],
        max_tokens=1024,
        temperature=0.2,
    )

    raw = response.choices[0].message.content
    return extract_json(raw)


async def review_pr_summary(pr_title: str, repo: str, reviews: list[dict]) -> str:
    """Generate a high-level PR summary from all file reviews."""
    issues_text = "\n".join(
        f"- [{r['verdict'].upper()}] {r['filename']}: {r['summary']}"
        for r in reviews
    )
    response = await client.chat.completions.create(
        model=settings.groq_model,
        messages=[
            {"role": "system", "content": "You are a senior engineer writing a brief PR review summary. Be direct and concise — 2-3 sentences max."},
            {"role": "user", "content": f"PR: '{pr_title}' in {repo}\n\nFile reviews:\n{issues_text}\n\nWrite a brief overall summary."}
        ],
        max_tokens=200,
        temperature=0.3,
    )
    return response.choices[0].message.content.strip()
