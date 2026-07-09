from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.user import User
from app.api.deps import get_current_user

router = APIRouter(prefix="/leaderboard", tags=["Leaderboard & Competitions"])

@router.get("")
def get_leaderboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Query all users ordered by XP descending
    users = db.query(User).order_by(User.xp.desc()).all()
    
    leaderboard = []
    current_user_rank = 1
    
    for idx, u in enumerate(users):
        rank = idx + 1
        if u.id == current_user.id:
            current_user_rank = rank
            
        leaderboard.append({
            "rank": rank,
            "id": u.id,
            "name": u.name,
            "college": u.college or "Self-Taught",
            "coding": u.coding_score,
            "aptitude": u.aptitude_score,
            "technical": u.technical_score,
            "resume": u.resume_score,
            "interview": u.interview_score,
            "xp": u.xp,
            "level": u.level,
            "streak": u.streak,
            "total": round((u.coding_score + u.aptitude_score + u.technical_score + u.resume_score + u.interview_score) / 5.0, 1)
        })
        
    return {
        "leaderboard": leaderboard,
        "current_user_rank": current_user_rank
    }

@router.get("/rank")
def get_user_rank(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Fast count of users with more XP
    total_better = db.query(User).filter(User.xp > current_user.xp).count()
    return {"rank": total_better + 1}
