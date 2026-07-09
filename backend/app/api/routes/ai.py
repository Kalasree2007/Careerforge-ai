import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from app.core.database import get_db
from app.models.user import User
from app.models.models_extra import Roadmap, RecentActivity
from app.api.deps import get_current_user
from app.services.ai import ai_service
from pydantic import BaseModel

router = APIRouter(prefix="/ai", tags=["AI Assistance Flagship"])


@router.get("/test")
def test_ai():
    """Quick health check for Groq integration — no auth required."""
    from app.core.config import settings
    key = settings.GROQ_API_KEY or ""
    key_set = bool(key and not key.startswith("your-") and len(key) > 20)
    working_model = getattr(ai_service, "working_model", None)
    client_ready = ai_service.client is not None

    if not key_set:
        return {
            "status": "no_key",
            "message": "GROQ_API_KEY is not set. Open backend/.env and paste your key, then restart the backend.",
            "key_set": False,
        }

    if not client_ready:
        return {
            "status": "client_error",
            "message": "Groq client failed to initialize. Check your API key.",
            "key_set": True,
            "client_ready": False,
        }

    # Try a minimal real call
    try:
        result = ai_service.get_completion(
            [{"role": "user", "content": "Reply with exactly: OK"}],
            system_prompt="You are a test bot."
        )
        return {
            "status": "ok",
            "message": "Groq AI is working correctly.",
            "model_used": ai_service.working_model,
            "response_preview": result[:80],
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e),
            "key_set": True,
        }

class ChatPayload(BaseModel):
    messages: List[Dict[str, str]]
    page_context: Optional[Dict[str, Any]] = None

class RoadmapPayload(BaseModel):
    dream_company: str
    skill_level: str
    weak_areas: List[str]
    hours: int
    timeline: str  # e.g., "3 months"

@router.post("/chat")
def chat_assistant(payload: ChatPayload, current_user: User = Depends(get_current_user)):
    system_prompt = (
        f"You are CareerForge AI, a premium personal placement mentor. "
        f"Candidate: {current_user.name}. "
        f"College: {current_user.college or 'N/A'}, Year: {current_user.year or 'N/A'}. "
        f"Dream Company: {current_user.dream_company or 'Any Product Company'}. "
        f"XP: {current_user.xp}, Level: {current_user.level}, Streak: {current_user.streak} days. "
        f"Scores — Coding: {current_user.coding_score}%, Aptitude: {current_user.aptitude_score}%, "
        f"Technical: {current_user.technical_score}%, Resume: {current_user.resume_score}%, "
        f"Interview: {current_user.interview_score}%.\n"
        "Respond helpfully, concisely, and in plain text (no LaTeX). "
        "Be specific to placement preparation context."
    )

    if payload.page_context:
        system_prompt += f"\nCurrent page context: {payload.page_context}"

    response = ai_service.get_completion(payload.messages, system_prompt=system_prompt)
    return {"message": response}

@router.post("/roadmap")
def generate_roadmap(
    payload: RoadmapPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    params = {
        "dream_company": payload.dream_company,
        "skill_level": payload.skill_level,
        "weak_areas": ", ".join(payload.weak_areas),
        "hours": payload.hours,
        "timeline": payload.timeline
    }
    
    roadmap_data = ai_service.generate_roadmap(params)
    
    # Store in database
    db_roadmap = Roadmap(
        user_id=current_user.id,
        dream_company=payload.dream_company,
        roadmap_data=json.dumps(roadmap_data)
    )
    db.add(db_roadmap)
    
    # Update profile parameters
    current_user.dream_company = payload.dream_company
    
    activity = RecentActivity(
        user_id=current_user.id,
        type="roadmap",
        text=f"Generated personalized study roadmap for {payload.dream_company}",
        xp=50
    )
    current_user.xp += 50
    
    db.add(activity)
    db.commit()
    db.refresh(current_user)
    
    return {
        "roadmap": roadmap_data,
        "user_xp": current_user.xp,
        "user_level": current_user.level
    }

@router.get("/roadmap")
def get_roadmap(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    roadmap = db.query(Roadmap).filter(Roadmap.user_id == current_user.id).order_by(Roadmap.created_at.desc()).first()
    if not roadmap:
        return {"roadmap": None}
    import json
    return {
        "dream_company": roadmap.dream_company,
        "roadmap": json.loads(roadmap.roadmap_data),
        "created_at": roadmap.created_at
    }

@router.post("/progress-analysis")
def analyze_progress(current_user: User = Depends(get_current_user)):
    prompt = (
        f"Review candidate current scores for placement readiness:\n"
        f"- Coding: {current_user.coding_score}%\n"
        f"- Aptitude: {current_user.aptitude_score}%\n"
        f"- Technical: {current_user.technical_score}%\n"
        f"- Resume: {current_user.resume_score}%\n"
        f"- Interview: {current_user.interview_score}%\n"
        f"- Streak: {current_user.streak} days\n"
        f"- XP/Level: {current_user.xp} XP / Level {current_user.level}\n\n"
        "Provide a comprehensive, high-quality, professional performance analysis in Markdown formatting. Include sections for:\n"
        "1. **Weak Subjects** and action plans.\n"
        "2. **Strong Directions** already mastered.\n"
        "3. **Study Pattern Optimization** advice.\n"
        "4. **Productivity Score** (calculated mathematically)."
    )
    
    system = "You are a Placement Readiness Director. Formulate a structured performance critique in markdown format."
    response = ai_service.get_completion([{"role": "user", "content": prompt}], system_prompt=system)
    return {"analysis": response}
