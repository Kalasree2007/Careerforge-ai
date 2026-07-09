import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Dict, Any
from app.core.database import get_db
from app.models.user import User
from app.models.models_extra import Resume, RecentActivity
from app.api.deps import get_current_user
from app.services.ai import ai_service
from pydantic import BaseModel

router = APIRouter(prefix="/resume", tags=["Resume Builder"])

class SaveResumePayload(BaseModel):
    data: Dict[str, Any]

@router.get("")
def get_resume(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    if not resume:
        # Return a blank structure as default
        default_data = {
            "personal": {"name": current_user.name, "email": current_user.email, "phone": "", "college": current_user.college or "", "year": current_user.year or ""},
            "education": [],
            "skills": "",
            "projects": [],
            "experience": [],
            "achievements": [],
            "certifications": []
        }
        return {"data": default_data, "ats_score": 0.0, "suggestions": []}
    return {
        "data": json.loads(resume.data),
        "ats_score": resume.ats_score,
        "suggestions": json.loads(resume.suggestions) if resume.suggestions else []
    }

@router.put("")
def save_resume(
    payload: SaveResumePayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    
    # Calculate simple base score on text length
    data_str = json.dumps(payload.data)
    skills = payload.data.get("skills", "")
    projects = payload.data.get("projects", [])
    
    # Base calculation
    base_score = 40.0
    if len(skills.strip()) > 5:
        base_score += 15.0
    if len(projects) > 0:
        base_score += min(30.0, len(projects) * 15.0)
    if payload.data.get("experience"):
        base_score += 15.0
        
    ats_score = min(98.0, base_score)

    if not resume:
        resume = Resume(
            user_id=current_user.id,
            data=data_str,
            ats_score=ats_score,
            suggestions=json.dumps(["Initial save completed. Run AI Optimize for full review."])
        )
        db.add(resume)
    else:
        resume.data = data_str
        resume.ats_score = ats_score

    # Sync score to user profile
    current_user.resume_score = ats_score
    
    activity = RecentActivity(
        user_id=current_user.id,
        type="resume",
        text="Updated resume template details",
        xp=15
    )
    current_user.xp += 15
    new_level = (current_user.xp // 1000) + 1
    if new_level > current_user.level:
        current_user.level = new_level
        
    db.add(activity)
    db.commit()
    db.refresh(resume)

    return {
        "success": True,
        "ats_score": resume.ats_score,
        "suggestions": json.loads(resume.suggestions) if resume.suggestions else []
    }

@router.post("/optimize")
def optimize_resume(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    resume = db.query(Resume).filter(Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=400, detail="Create and save a resume first before optimizing")

    resume_data = json.loads(resume.data)
    # Invoke AI Service
    ai_feedback = ai_service.review_resume(resume_data)
    
    # Update score and recommendations
    ats_score = ai_feedback.get("ats_score", 75.0)
    resume.ats_score = ats_score
    resume.suggestions = json.dumps(ai_feedback)
    
    current_user.resume_score = ats_score
    
    activity = RecentActivity(
        user_id=current_user.id,
        type="resume",
        text=f"AI optimized resume. New ATS score: {ats_score}%",
        xp=50
    )
    current_user.xp += 50
    
    db.add(activity)
    db.commit()
    db.refresh(resume)
    
    return {
        "ats_score": ats_score,
        "analysis": ai_feedback
    }
