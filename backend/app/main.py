from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.db.base import Base
from app.db.session import engine, SessionLocal
from app.api.v1 import api_router
from app.seed import seed_exercises, seed_demo_user

# Initialize database tables on app startup
Base.metadata.create_all(bind=engine)

# Seed default exercise database and demo user
db = SessionLocal()
try:
    seed_exercises(db)
    seed_demo_user(db)
finally:
    db.close()

import os
from fastapi.staticfiles import StaticFiles

# Ensure uploads directory exists
os.makedirs(os.path.join("static", "uploads", "selfies"), exist_ok=True)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Serve static uploads directory
app.mount("/static", StaticFiles(directory="static"), name="static")

# CORS middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "status": "online",
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs": "/docs"
    }
