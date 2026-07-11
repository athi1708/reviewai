from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from db.database import init_db
from routers import reviews, analytics, webhook
from routers import settings as settings_router
from routers import notifications
from routers import auth
from config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="ReviewAI",
    description="AI-powered GitHub PR reviewer using Groq + LLaMA 3",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://reviewai-pi.vercel.app",
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(reviews.router)
app.include_router(analytics.router)
app.include_router(webhook.router)
app.include_router(settings_router.router)
app.include_router(notifications.router)
app.include_router(auth.router)


@app.get("/")
async def root():
    return {"status": "ok", "app": "ReviewAI", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "healthy"}