import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.models.user import User
from app.models.models_extra import AptitudeQuestion, RecentActivity
from app.api.deps import get_current_user
from pydantic import BaseModel

router = APIRouter(prefix="/aptitude", tags=["Aptitude Practice"])

class CompleteAptitudePayload(BaseModel):
    topic: str
    score: float  # Percentage of correct answers

@router.get("/questions")
def get_questions(
    topic: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(AptitudeQuestion)
    if topic and topic != "All":
        query = query.filter(AptitudeQuestion.topic == topic)
        
    questions = query.all()
    
    result = []
    for q in questions:
        result.append({
            "id": q.id,
            "topic": q.topic,
            "question": q.question,
            "options": json.loads(q.options) if q.options else [],
            "explanation": q.explanation,
            "hints": json.loads(q.hints) if q.hints else []
        })
    return result

@router.post("/complete")
def complete_aptitude(
    payload: CompleteAptitudePayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Award XP based on completion
    xp_earned = int(payload.score * 1.5)  # E.g. 100% score = 150 XP
    if xp_earned > 0:
        current_user.xp += xp_earned
        new_level = (current_user.xp // 1000) + 1
        if new_level > current_user.level:
            current_user.level = new_level
            
        current_user.aptitude_score = min(100.0, current_user.aptitude_score + (payload.score / 10.0))
        
        # Add activity log
        activity = RecentActivity(
            user_id=current_user.id,
            type="aptitude",
            text=f"Completed {payload.topic} Aptitude Quiz with {payload.score}% success",
            xp=xp_earned
        )
        db.add(activity)
        db.commit()
        db.refresh(current_user)
        
    return {
        "success": True,
        "xp_gained": xp_earned,
        "user_xp": current_user.xp,
        "user_level": current_user.level,
        "aptitude_score": current_user.aptitude_score
    }
