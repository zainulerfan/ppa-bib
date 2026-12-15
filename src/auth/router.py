"""Authentication Router.

Endpoint login dan profil pengguna untuk tim HC / Admin PPA Site BIB.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordRequestForm

from src.core.config import settings
from src.core.security import (
    AuthenticatedUser,
    create_access_token,
    get_current_user,
)
from src.auth.schemas import LoginRequest, TokenResponse, UserProfileResponse

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Login HC Admin & Dapatkan JWT Access Token",
    description="Mendukung JSON Body ({username, password}) dan Form Data (Swagger UI OAuth2)",
)
async def login(
    request: Request,
    form_data: Optional[OAuth2PasswordRequestForm] = Depends(None),
):
    # Deteksi input dari Form (Swagger OAuth2) atau JSON Payload (Frontend React/Vue)
    content_type = request.headers.get("content-type", "")
    username = ""
    password = ""

    if "application/json" in content_type:
        try:
            body = await request.json()
            login_req = LoginRequest(**body)
            username = login_req.username
            password = login_req.password
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Format JSON login tidak valid.",
            )
    else:
        # Fallback form data
        form = await request.form()
        username = form.get("username", "")
        password = form.get("password", "")

    # Validasi kredensial Admin HC PPA Site BIB
    if username != settings.ADMIN_USERNAME or password != settings.ADMIN_PASSWORD:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Username atau password yang Anda masukkan salah.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Generate JWT Token
    token_payload = {
        "sub": settings.ADMIN_USERNAME,
        "email": settings.ADMIN_EMAIL,
        "role": "HR_ADMIN",
    }
    access_token = create_access_token(token_payload)

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in_minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES,
        user=UserProfileResponse(
            username=settings.ADMIN_USERNAME,
            email=settings.ADMIN_EMAIL,
            full_name=settings.ADMIN_FULL_NAME,
            role="HR_ADMIN",
        ),
    )


@router.get(
    "/me",
    response_model=UserProfileResponse,
    summary="Ambil Informasi Akun yang Sedang Login",
)
async def get_my_profile(
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    """Mengecek validitas token dan mengembalikan data profil pengguna saat ini."""
    return UserProfileResponse(
        username=current_user.username,
        email=current_user.email,
        full_name=current_user.full_name,
        role=current_user.role,
    )

