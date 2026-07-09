import datetime
import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from app.core.database import get_db
from app.models.user import User
from app.models.models_extra import RecentActivity, Bookmark, Notification, UserBadge
from app.api.deps import get_current_user
from pydantic import BaseModel

router = APIRouter(tags=["Secondary Modules Hub"])

class ProfileUpdatePayload(BaseModel):
    name: Optional[str] = None
    college: Optional[str] = None
    year: Optional[str] = None
    dream_company: Optional[str] = None

class BookmarkPayload(BaseModel):
    item_type: str
    item_id: str

@router.get("/library")
def get_library():
    # Resource guides mock list
    return [
        {"id": 1, "title": "DBMS Indexing Guide", "subject": "DBMS", "type": "notes", "readTime": "10 min"},
        {"id": 2, "title": "System Design Cheat Sheet", "subject": "System Design", "type": "pdf", "readTime": "15 min"},
        {"id": 3, "title": "Framer Motion Animations Handbook", "subject": "Web Development", "type": "notes", "readTime": "8 min"},
        {"id": 4, "title": "Linux Kernel Scheduling Methods", "subject": "Operating Systems", "type": "flashcard", "readTime": "12 min"},
        {"id": 5, "title": "Object Oriented Patterns in Python", "subject": "OOP", "type": "video", "readTime": "20 min"}
    ]

@router.get("/activities")
def get_activities(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    activities = db.query(RecentActivity).filter(RecentActivity.user_id == current_user.id)\
        .order_by(RecentActivity.created_at.desc()).limit(15).all()
        
    return [
        {
            "id": act.id,
            "type": act.type,
            "text": act.text,
            "xp": act.xp,
            "created_at": act.created_at.strftime("%Y-%m-%d %H:%M:%S")
        } for act in activities
    ]

@router.get("/bookmarks")
def get_bookmarks(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    bookmarks = db.query(Bookmark).filter(Bookmark.user_id == current_user.id).all()
    return [{"item_type": bm.item_type, "item_id": bm.item_id} for bm in bookmarks]

@router.post("/bookmarks/toggle")
def toggle_bookmark(
    payload: BookmarkPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    bm = db.query(Bookmark).filter(
        Bookmark.user_id == current_user.id,
        Bookmark.item_type == payload.item_type,
        Bookmark.item_id == payload.item_id
    ).first()
    
    if bm:
        db.delete(bm)
        db.commit()
        return {"bookmarked": False}
    else:
        new_bm = Bookmark(
            user_id=current_user.id,
            item_type=payload.item_type,
            item_id=payload.item_id
        )
        db.add(new_bm)
        db.commit()
        return {"bookmarked": True}

@router.get("/notifications")
def get_notifications(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    notifications = db.query(Notification).filter(Notification.user_id == current_user.id)\
        .order_by(Notification.created_at.desc()).limit(10).all()
        
    if not notifications:
        # Prepopulate default alerts
        defaults = [
            Notification(user_id=current_user.id, message="Welcome to CareerForge AI! Practice to gain XP.", is_read=False),
            Notification(user_id=current_user.id, message=f"You are {int(current_user.streak * 8.0)}% consistent. Keep it up!", is_read=False)
        ]
        db.add_all(defaults)
        db.commit()
        notifications = db.query(Notification).filter(Notification.user_id == current_user.id)\
            .order_by(Notification.created_at.desc()).all()
            
    return [
        {
            "id": n.id,
            "message": n.message,
            "is_read": n.is_read,
            "created_at": n.created_at
        } for n in notifications
    ]

@router.post("/notifications/clear")
def clear_notifications(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db.query(Notification).filter(Notification.user_id == current_user.id).delete()
    db.commit()
    return {"success": True}

@router.get("/daily-challenge")
def get_daily_challenge(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return {
        "challenges": [
            {"id": 1, "type": "coding", "title": "Check duplicate values in array", "points": 50, "done": False},
            {"id": 2, "type": "aptitude", "title": "Solve 3 ratio and speed MCQs", "points": 30, "done": False},
            {"id": 3, "type": "technical", "title": "Review 5 flashcards on Normalization", "points": 20, "done": False}
        ],
        "streak": current_user.streak,
        "date": datetime.date.today().strftime("%Y-%m-%d")
    }

@router.post("/daily-challenge/complete/{challenge_id}")
def complete_daily_challenge(
    challenge_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Award points as XP
    xp_award = 30
    if challenge_id == 1:
        xp_award = 50
    elif challenge_id == 2:
        xp_award = 30
    else:
        xp_award = 20
        
    current_user.xp += xp_award
    new_level = (current_user.xp // 1000) + 1
    if new_level > current_user.level:
        current_user.level = new_level
        
    current_user.streak += 1
    
    activity = RecentActivity(
        user_id=current_user.id,
        type="badge",
        text=f"Completed daily challenge #{challenge_id}",
        xp=xp_award
    )
    db.add(activity)
    db.commit()
    db.refresh(current_user)
    
    return {
        "success": True,
        "xp_gained": xp_award,
        "user_xp": current_user.xp,
        "user_level": current_user.level,
        "streak": current_user.streak
    }

@router.get("/profile")
def get_profile(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Query badges
    badges = db.query(UserBadge).filter(UserBadge.user_id == current_user.id).all()
    badge_names = [b.badge_name for b in badges]
    
    if not badge_names:
        # Give a default badge
        default_b = UserBadge(user_id=current_user.id, badge_name="First Session Badge")
        db.add(default_b)
        db.commit()
        badge_names = ["First Session Badge"]
        
    return {
        "name": current_user.name,
        "email": current_user.email,
        "college": current_user.college,
        "year": current_user.year,
        "dream_company": current_user.dream_company,
        "xp": current_user.xp,
        "level": current_user.level,
        "streak": current_user.streak,
        "scores": {
            "overall": round((current_user.coding_score + current_user.aptitude_score + current_user.technical_score + current_user.resume_score + current_user.interview_score) / 5.0, 1),
            "coding": current_user.coding_score,
            "aptitude": current_user.aptitude_score,
            "technical": current_user.technical_score,
            "resume": current_user.resume_score,
            "interview": current_user.interview_score,
        },
        "badges": badge_names,
        "skills": ["JavaScript", "Python", "SQL", "HTML/CSS", "React"]
    }

@router.put("/profile")
def update_profile(
    payload: ProfileUpdatePayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if payload.name:
        current_user.name = payload.name
    if payload.college:
        current_user.college = payload.college
    if payload.year is not None:
        current_user.year = payload.year
    if payload.dream_company:
        current_user.dream_company = payload.dream_company
        
    db.commit()
    db.refresh(current_user)
    return {"success": True, "name": current_user.name}
