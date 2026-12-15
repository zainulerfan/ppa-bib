"""Application Configuration Settings.

Menggunakan Pydantic Settings v2 untuk validasi environment variables.
"""

from typing import List, Union
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
import json


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    PROJECT_NAME: str = "PPA Internship Kanban API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"

    # Database (Default ke SQLite Async untuk pengujian lokal tanpa Docker)
    DATABASE_URL: str = (
        "sqlite+aiosqlite:///./ppa_magang_local.db"
    )

    # CORS
    CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost",
        "http://localhost:80",
        "http://127.0.0.1",
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

    # File Storage
    STORAGE_BACKEND: str = "local"  # 'local' or 's3'
    LOCAL_STORAGE_DIR: str = "storage/uploads"
    MAX_FILE_SIZE_MB: int = 5

    # JWT Authentication
    JWT_SECRET_KEY: str = "ppa_bib_super_secret_jwt_key_site_borneo_2026"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 12  # 12 hours

    # Hardcoded HR Admin (Bypass DB User)
    ADMIN_USERNAME: str = "admin_hr"
    ADMIN_PASSWORD: str = "ppa_bib_internship2026"
    ADMIN_EMAIL: str = "hc@ppa-bib.com"
    ADMIN_FULL_NAME: str = "HC Admin Site Borneo Indobara"

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            if v.startswith("[") and v.endswith("]"):
                try:
                    return json.loads(v)
                except Exception:
                    pass
            return [i.strip() for i in v.split(",") if i.strip()]
        elif isinstance(v, list):
            return v
        return ["*"]


settings = Settings()
