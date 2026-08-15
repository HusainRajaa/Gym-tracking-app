import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Gym Tracker API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Database Settings
    # Default to SQLite for zero-config local dev, or PostgreSQL when set in Docker/Neon
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./gym_tracker.db")
    
    # Fix Heroku/Neon style postgres:// URLs for SQLAlchemy 2.0
    @property
    def sqlalchemy_database_url(self) -> str:
        url = self.DATABASE_URL
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql://", 1)
        return url

    # Authentication & Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "gym-tracker-super-secret-jwt-key-2026-secure-token-lift-apex")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # CORS
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "*"
    ]

    class Config:
        case_sensitive = True

settings = Settings()
