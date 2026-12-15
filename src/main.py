"""
Entry Point Aplikasi - Sistem Pendaftaran Magang PPA Site BIB
"""

from contextlib import asynccontextmanager
import logging
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from src.core.config import settings
from src.core.database import Base, engine
from src.auth.router import router as auth_router
from src.internship.router import router as internship_router

# Setup Logging Sederhana
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Auto-create tables saat startup (ideal untuk SQLite / development lokal)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    await engine.dispose()


# 1. Inisialisasi Aplikasi
app = FastAPI(
    title="PPA Internship Kanban API",
    description="Sistem Pendaftaran dan Pengelolaan Kartu Kanban Magang PT Putra Perkasa Abadi - Site Borneo Indobara.",
    version="1.0.0",
    docs_url="/api/docs",    # Swagger UI
    redoc_url="/api/redoc",  # ReDoc
    lifespan=lifespan,
)

# 2. Konfigurasi CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,  # Ambil dari env/settings
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Registrasi Router
app.include_router(auth_router)
app.include_router(internship_router)

# 4. Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Menangkap error tak terduga tanpa menimpa HTTP & Validation exceptions."""
    if isinstance(exc, (StarletteHTTPException, RequestValidationError)):
        raise exc

    logger.error(f"Global Error di {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Terjadi kesalahan pada server. Silakan hubungi administrator."},
    )

@app.get("/", tags=["Health Check"])
async def root():
    return {"message": "API Sistem Magang PPA Site BIB Berjalan Normal."}
