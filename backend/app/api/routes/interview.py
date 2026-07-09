from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from app.core.database import get_db
from app.models.user import User
from app.models.models_extra import TechnicalQuestion, RecentActivity
from app.api.deps import get_current_user
from app.services.ai import ai_service
from pydantic import BaseModel

router = APIRouter(prefix="/interview", tags=["Mock Interview Coach"])

class StartSessionPayload(BaseModel):
    category: str  # HR / Technical / Behavioral / Mixed / Company Specific
    company: Optional[str] = None

class EvaluateResponsePayload(BaseModel):
    question: str
    response: str
    history: List[Dict[str, str]]

@router.get("/questions")
def get_interview_questions(
    type: Optional[str] = None,
    company: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Retrieve technical questions that have interview type
    query = db.query(TechnicalQuestion).filter(TechnicalQuestion.type == "interview")
    if type and type != "All":
        query = query.filter(TechnicalQuestion.subject == type)
        
    questions = query.all()
    
    # Map to standardized Interview question format
    result = []
    for idx, q in enumerate(questions):
        result.append({
            "id": q.id,
            "category": "Technical",
            "company": company or "Google",
            "question": q.question,
            "solution": q.explanation,
            "hints": ["Understand boundary conditions", "Explain in STAR format"]
        })
        
    # Append structured default HR/Behavioral questions
    defaults = [
        {"id": 1001, "category": "HR", "company": "All", "question": "Tell me about yourself.", "solution": "Walk through your background, projects and readiness.", "hints": ["Keep it under 2 minutes", "Focus on technical achievements"]},
        {"id": 1002, "category": "Behavioral", "company": "Amazon", "question": "Tell me about a time you faced a conflict in a group project and how you resolved it.", "solution": "Explain the conflict neutrally, show leadership and resolution.", "hints": ["Use STAR method", "Highlight collaboration"]},
        {"id": 1003, "category": "HR", "company": "Microsoft", "question": "Why do you want to join our company?", "solution": "Showcase your alignment with Microsoft's mission.", "hints": ["Mention growth opportunities"]}
    ]
    
    result.extend(defaults)
    return result

@router.post("/evaluate")
def evaluate_question(
    payload: EvaluateResponsePayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    res = ai_service.evaluate_interview_response(payload.question, payload.response, payload.history)
    
    rating = res.get("rating", 7)
    comm_score = res.get("communication_score", 70)
    tech_score = res.get("technical_accuracy", 70)
    
    # Calculate overall interview performance
    calculated = float(comm_score + tech_score) / 2.0
    current_user.interview_score = min(100.0, current_user.interview_score + 1.0)
    
    # Award XP
    xp = 30
    current_user.xp += xp
    new_level = (current_user.xp // 1000) + 1
    if new_level > current_user.level:
        current_user.level = new_level
        
    activity = RecentActivity(
        user_id=current_user.id,
        type="interview",
        text=f"Submitted answer to interview mock question",
        xp=xp
    )
    db.add(activity)
    db.commit()
    db.refresh(current_user)
    
    return {
        "rating": rating,
        "communication_score": comm_score,
        "technical_accuracy": tech_score,
        "grammar_comments": res.get("grammar_comments", "Good answer!"),
        "sample_better_answer": res.get("sample_better_answer", "Try structuring it using STAR framework."),
        "follow_up_question": res.get("follow_up_question", "Next question details..."),
        "user_xp": current_user.xp,
        "user_level": current_user.level
    }
