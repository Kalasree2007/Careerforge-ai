from pydantic import BaseModel, EmailStr
from typing import Optional


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    college: Optional[str] = None
    year: Optional[str] = None      # accept as string ("1st", "2nd" etc.)
    dream_company: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    college: Optional[str] = None
    year: Optional[str] = None
    avatar_url: Optional[str] = None
    xp: int
    level: int
    streak: int
    coding_score: float
    aptitude_score: float
    technical_score: float
    resume_score: float
    interview_score: float
    dream_company: Optional[str] = None

    class Config:
        from_attributes = True


TokenResponse.model_rebuild()
