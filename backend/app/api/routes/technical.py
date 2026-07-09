import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.models.user import User
from app.models.models_extra import TechnicalQuestion, RecentActivity
from app.api.deps import get_current_user
from pydantic import BaseModel

router = APIRouter(prefix="/technical", tags=["Technical Knowledge"])

class CompleteTechQuizPayload(BaseModel):
    subject: str
    score: float # Percentage 0-100

@router.get("/subjects")
def get_subjects(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Standard list of subjects
    subjects = [
        "Operating Systems", "DBMS", "Computer Networks", "OOP", 
        "Java", "Python", "C++", "Web Development", "System Design", "SQL"
    ]
    
    # Calculate concept count, quiz count, flashcard count per subject
    result = []
    for sub in subjects:
        questions = db.query(TechnicalQuestion).filter(TechnicalQuestion.subject == sub).all()
        q_count = len([q for q in questions if q.type == "quiz"])
        fc_count = len([q for q in questions if q.type == "flashcard"])
        concept_count = len([q for q in questions if q.type in ["concept", "interview"]])
        
        result.append({
            "subject": sub,
            "quiz_count": q_count or 5,
            "flashcard_count": fc_count or 5,
            "concept_count": concept_count or 5
        })
    return result

@router.get("/questions")
def get_questions(
    subject: Optional[str] = None,
    type: Optional[str] = None,    # concept/quiz/flashcard/interview
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(TechnicalQuestion)
    if subject and subject != "All":
        query = query.filter(TechnicalQuestion.subject == subject)
    if type and type != "All":
        query = query.filter(TechnicalQuestion.type == type)
        
    questions = query.all()
    
    result = []
    for q in questions:
        result.append({
            "id": q.id,
            "subject": q.subject,
            "type": q.type,
            "question": q.question,
            "options": json.loads(q.options) if q.options else [],
            "explanation": q.explanation,
            "hints": json.loads(q.hints) if q.hints else []
        })
    return result

@router.post("/quiz/complete")
def complete_quiz(
    payload: CompleteTechQuizPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Award XP based on completion
    xp_earned = int(payload.score * 1.2)  # E.g. 100% score = 120 XP
    if xp_earned > 0:
        current_user.xp += xp_earned
        new_level = (current_user.xp // 1000) + 1
        if new_level > current_user.level:
            current_user.level = new_level
            
        current_user.technical_score = min(100.0, current_user.technical_score + (payload.score / 12.0))
        
        # Add activity log
        activity = RecentActivity(
            user_id=current_user.id,
            type="technical",
            text=f"Completed {payload.subject} Technical Quiz with {payload.score}% score",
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
        "technical_score": current_user.technical_score
    }
