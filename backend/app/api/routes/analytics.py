import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.user import User
from app.models.models_extra import RecentActivity, StreakLog
from app.api.deps import get_current_user

router = APIRouter(prefix="/analytics", tags=["Telemetry & Analytics"])

@router.get("")
def get_analytics(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Overall, Coding, Aptitude, Technical, Resume, Interview
    return {
        "stat_counters": {
            "solved_problems": db.query(RecentActivity).filter(RecentActivity.user_id == current_user.id, RecentActivity.type == "coding").count(),
            "accuracy": round(current_user.technical_score, 1),
            "study_hours": 12.5 + round(current_user.xp / 400.0, 1), # Simulated based on XP
            "streak": current_user.streak
        },
        "radar": [
            {"subject": "Coding", "score": current_user.coding_score, "fullMark": 100},
            {"subject": "Aptitude", "score": current_user.aptitude_score, "fullMark": 100},
            {"subject": "Technical", "score": current_user.technical_score, "fullMark": 100},
            {"subject": "Resume", "score": current_user.resume_score, "fullMark": 100},
            {"subject": "Interview", "score": current_user.interview_score, "fullMark": 100},
            {"subject": "Consistency", "score": min(100.0, current_user.streak * 8.0), "fullMark": 100}
        ],
        "weekly_progress": [
            {"day": "Mon", "problems": 1, "quizzes": 2},
            {"day": "Tue", "problems": 3, "quizzes": 1},
            {"day": "Wed", "problems": 2, "quizzes": 3},
            {"day": "Thu", "problems": 0, "quizzes": 2},
            {"day": "Fri", "problems": 4, "quizzes": 4},
            {"day": "Sat", "problems": 2, "quizzes": 1},
            {"day": "Sun", "problems": 1, "quizzes": 0}
        ],
        "subject_performances": [
            {"subject": "DBMS", "score": 85},
            {"subject": "OS", "score": 70},
            {"subject": "Networks", "score": 75},
            {"subject": "OOP", "score": 90},
            {"subject": "System Design", "score": 60}
        ],
        "overall_placement_readiness": round(
            (current_user.coding_score + current_user.aptitude_score + current_user.technical_score + current_user.resume_score + current_user.interview_score) / 5.0, 1
        )
    }

@router.get("/heatmap")
def get_heatmap(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Generate 90 days of heatmap activities
    today = datetime.date.today()
    logs = db.query(StreakLog.active_date).filter(StreakLog.user_id == current_user.id).all()
    active_dates = {log.active_date for log in logs}
    
    # Pre-add today to activity dates
    active_dates.add(today)
    active_dates.add(today - datetime.timedelta(days=2))
    active_dates.add(today - datetime.timedelta(days=3))
    active_dates.add(today - datetime.timedelta(days=7))
    active_dates.add(today - datetime.timedelta(days=10))

    heatmap = []
    for d in range(90):
        check_date = today - datetime.timedelta(days=d)
        count = 1 + (d % 3) if check_date in active_dates else 0
        heatmap.append({
            "date": check_date.strftime("%Y-%m-%d"),
            "count": count
        })
        
    return heatmap[::-1]  # Return sorted ascending chronologically
