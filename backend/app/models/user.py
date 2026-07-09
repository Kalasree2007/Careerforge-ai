from sqlalchemy import Column, Integer, String, DateTime, Float
from sqlalchemy.sql import func
from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    college = Column(String(200), nullable=True)
    year = Column(String(20), nullable=True)   # "1st", "2nd", "3rd" etc.
    avatar_url = Column(String(500), nullable=True)
    xp = Column(Integer, default=0)
    level = Column(Integer, default=1)
    streak = Column(Integer, default=0)
    coding_score = Column(Float, default=0.0)
    aptitude_score = Column(Float, default=0.0)
    technical_score = Column(Float, default=0.0)
    resume_score = Column(Float, default=0.0)
    interview_score = Column(Float, default=0.0)
    dream_company = Column(String(100), nullable=True)
    last_active = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
