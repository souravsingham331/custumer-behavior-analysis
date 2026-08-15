from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "Customer Behavior Analytics Platform"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Secret Key & Security
    SECRET_KEY: str = "dev-secret-key-customer-behavior-analytics-super-secure-change-in-production-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days for dev convenience
    
    # Database
    # Default to SQLite for zero-config local runs, PostgreSQL for production/docker
    DATABASE_URL: str = "sqlite:///./analytics.db"
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "*"
    ]
    
    # ML / Analytics Settings
    CHURN_INACTIVE_DAYS_THRESHOLD: int = 90
    RANDOM_SEED: int = 42

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="allow")

settings = Settings()
