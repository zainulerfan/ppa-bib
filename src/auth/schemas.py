"""Authentication Schemas."""

from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    username: str = Field(..., examples=["admin_hr"])
    password: str = Field(..., examples=["ppa_bib_internship2026"])


class UserProfileResponse(BaseModel):
    username: str
    email: str
    full_name: str
    role: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in_minutes: int
    user: UserProfileResponse

