from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    groq_api_key: str = ""
    groq_model: str = "llama3-70b-8192"
    github_token: str = ""
    github_webhook_secret: str = ""
    secret_key: str = "changeme"
    database_url: str = "sqlite+aiosqlite:///./reviewai.db"
    frontend_url: str = "http://localhost:5173"

    class Config:
        env_file = ".env"

settings = Settings()
