from sqlalchemy import Column, Integer, String, Text, Boolean, Float, DateTime, ForeignKey, Date
from sqlalchemy.sql import func
from app.core.database import Base

class CodingProblem(Base):
    __tablename__ = "coding_problems"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    constraints = Column(Text, nullable=True)
    examples = Column(Text, nullable=True)  # JSON list
    hints = Column(Text, nullable=True)     # JSON list
    solution = Column(Text, nullable=True)
    test_cases = Column(Text, nullable=True) # JSON list
    category = Column(String(100), index=True, nullable=False)
    difficulty = Column(String(50), index=True, nullable=False)


class AptitudeQuestion(Base):
    __tablename__ = "aptitude_questions"

    id = Column(Integer, primary_key=True, index=True)
    topic = Column(String(100), index=True, nullable=False)
    question = Column(Text, nullable=False)
    options = Column(Text, nullable=False)       # JSON list of options
    explanation = Column(Text, nullable=True)
    hints = Column(Text, nullable=True)         # JSON list


class TechnicalQuestion(Base):
    __tablename__ = "technical_questions"

    id = Column(Integer, primary_key=True, index=True)
    subject = Column(String(100), index=True, nullable=False)  # e.g., OS, DBMS
    type = Column(String(50), index=True, nullable=False)      # concept/quiz/flashcard/interview
    question = Column(Text, nullable=False)
    options = Column(Text, nullable=True)        # JSON list (only for quiz)
    explanation = Column(Text, nullable=True)
    hints = Column(Text, nullable=True)         # JSON list


class CodingSubmission(Base):
    __tablename__ = "coding_submissions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    problem_id = Column(Integer, ForeignKey("coding_problems.id", ondelete="CASCADE"), nullable=False)
    code = Column(Text, nullable=False)
    language = Column(String(50), nullable=False)
    status = Column(String(50), nullable=False)  # passed / failed
    passed_count = Column(Integer, default=0)
    total_count = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    data = Column(Text, nullable=False)          # JSON structure of resume
    ats_score = Column(Float, default=0.0)
    suggestions = Column(Text, nullable=True)    # JSON string
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class Roadmap(Base):
    __tablename__ = "roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    dream_company = Column(String(100), nullable=False)
    roadmap_data = Column(Text, nullable=False)  # JSON string
    created_at = Column(DateTime, server_default=func.now())


class UserBadge(Base):
    __tablename__ = "user_badges"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    badge_name = Column(String(100), nullable=False)
    unlocked_at = Column(DateTime, server_default=func.now())


class StreakLog(Base):
    __tablename__ = "streak_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    active_date = Column(Date, nullable=False)


class RecentActivity(Base):
    __tablename__ = "recent_activities"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type = Column(String(50), nullable=False)    # coding/aptitude/technical/resume/interview/badge/roadmap
    text = Column(String(500), nullable=False)
    xp = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    message = Column(String(500), nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())


class Bookmark(Base):
    __tablename__ = "bookmarks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    item_type = Column(String(50), nullable=False)  # coding/note/interview/company/roadmap
    item_id = Column(String(100), nullable=False)   # ID string or integer
    created_at = Column(DateTime, server_default=func.now())
