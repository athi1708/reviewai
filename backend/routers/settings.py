from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import json
import os

router = APIRouter(prefix="/api/settings", tags=["settings"])

SETTINGS_FILE = "settings.json"


def load_settings() -> dict:
    defaults = {
        "groq_api_key": os.getenv("GROQ_API_KEY", ""),
        "groq_model": os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
        "github_token": os.getenv("GITHUB_TOKEN", ""),
        "github_webhook_secret": os.getenv("GITHUB_WEBHOOK_SECRET", ""),
        "review_level": "standard",
        "skip_draft": True,
        "skip_lock_files": True,
        "notify_high": True,
        "notify_approved": True,
        "notify_merge": False,
        "email_notify": False,
        "display_name": "Alex Kim",
        "email": "",
    }
    if os.path.exists(SETTINGS_FILE):
        try:
            with open(SETTINGS_FILE, "r") as f:
                saved = json.load(f)
                defaults.update(saved)
        except Exception:
            pass
    return defaults


def save_settings(data: dict):
    existing = load_settings()
    existing.update({k: v for k, v in data.items() if v is not None})
    with open(SETTINGS_FILE, "w") as f:
        json.dump(existing, f, indent=2)
    update_env(existing)


def update_env(settings: dict):
    env_path = ".env"
    if not os.path.exists(env_path):
        return
    with open(env_path, "r") as f:
        lines = f.readlines()
    keys_to_update = {
        "GROQ_API_KEY": settings.get("groq_api_key", ""),
        "GROQ_MODEL": settings.get("groq_model", ""),
        "GITHUB_TOKEN": settings.get("github_token", ""),
        "GITHUB_WEBHOOK_SECRET": settings.get("github_webhook_secret", ""),
    }
    new_lines = []
    for line in lines:
        updated_line = line
        for key, val in keys_to_update.items():
            if line.startswith(f"{key}=") and val:
                updated_line = f"{key}={val}\n"
                break
        new_lines.append(updated_line)
    with open(env_path, "w") as f:
        f.writelines(new_lines)


class SettingsIn(BaseModel):
    groq_api_key: Optional[str] = None
    groq_model: Optional[str] = None
    github_token: Optional[str] = None
    github_webhook_secret: Optional[str] = None
    review_level: Optional[str] = None
    skip_draft: Optional[bool] = None
    skip_lock_files: Optional[bool] = None
    notify_high: Optional[bool] = None
    notify_approved: Optional[bool] = None
    notify_merge: Optional[bool] = None
    email_notify: Optional[bool] = None
    display_name: Optional[str] = None
    email: Optional[str] = None


@router.get("")
async def get_settings():
    s = load_settings()
    if s.get("groq_api_key"):
        s["groq_api_key"] = s["groq_api_key"][:8] + "••••••••••••••••"
    if s.get("github_token"):
        s["github_token"] = s["github_token"][:10] + "••••••••••••••••"
    if s.get("github_webhook_secret"):
        s["github_webhook_secret"] = "••••••••••••"
    return s


@router.post("")
async def update_settings(payload: SettingsIn):
    data = payload.model_dump(exclude_none=True)
    save_settings(data)
    return {"message": "Settings saved!", "updated": list(data.keys())}