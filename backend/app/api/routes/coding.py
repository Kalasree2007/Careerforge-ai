import json
import time
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel

from app.core.database import get_db
from app.models.user import User
from app.models.models_extra import CodingProblem, CodingSubmission, RecentActivity
from app.api.deps import get_current_user

router = APIRouter(prefix="/coding", tags=["Coding Practice"])

class SubmitPayload(BaseModel):
    problem_id: int
    code: str
    language: str

@router.get("/problems")
def get_problems(
    category: Optional[str] = None,
    difficulty: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(CodingProblem)
    
    if category and category != "All":
        query = query.filter(CodingProblem.category == category)
    if difficulty and difficulty != "All":
        query = query.filter(CodingProblem.difficulty == difficulty)
    if search:
        query = query.filter(CodingProblem.title.ilike(f"%{search}%") | CodingProblem.description.ilike(f"%{search}%"))
        
    problems = query.all()
    
    # Get solved problems for this user
    solved_problem_ids = db.query(CodingSubmission.problem_id)\
        .filter(CodingSubmission.user_id == current_user.id, CodingSubmission.status == "passed")\
        .distinct().all()
    solved_ids = {pid[0] for pid in solved_problem_ids}
    
    result = []
    for p in problems:
        result.append({
            "id": p.id,
            "title": p.title,
            "difficulty": p.difficulty,
            "category": p.category,
            "solved": p.id in solved_ids,
            "description": p.description[:120] + "..."
        })
    return result

@router.get("/problems/{problem_id}")
def get_problem(problem_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    p = db.query(CodingProblem).filter(CodingProblem.id == problem_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Coding problem not found")
        
    return {
        "id": p.id,
        "title": p.title,
        "description": p.description,
        "constraints": p.constraints,
        "examples": json.loads(p.examples) if p.examples else [],
        "hints": json.loads(p.hints) if p.hints else [],
        "solution": p.solution,
        "category": p.category,
        "difficulty": p.difficulty
    }

@router.post("/submit")
def submit_solution(
    payload: SubmitPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    p = db.query(CodingProblem).filter(CodingProblem.id == payload.problem_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Problem not found")

    # Simple mock compilation check
    # Check for basic syntax errors or empty code
    code = payload.code.strip()
    status_str = "passed"
    passed_cases = 3
    total_cases = 3
    
    if len(code) < 15 or "def " not in code:
        status_str = "failed"
        passed_cases = 0
    elif "error" in code.lower() or "syntax" in code.lower():
        status_str = "failed"
        passed_cases = 1

    # Save submission
    sub = CodingSubmission(
        user_id=current_user.id,
        problem_id=p.id,
        code=payload.code,
        language=payload.language,
        status=status_str,
        passed_count=passed_cases,
        total_count=total_cases
    )
    db.add(sub)
    
    # Award XP if passed
    added_xp = 0
    if status_str == "passed":
        # Check if already solved to prevent farming XP on the same question
        already_solved = db.query(CodingSubmission).filter(
            CodingSubmission.user_id == current_user.id,
            CodingSubmission.problem_id == p.id,
            CodingSubmission.status == "passed",
            CodingSubmission.id != sub.id
        ).first()
        
        if not already_solved:
            # Award based on difficulty
            difficulty_xp = {"Easy": 20, "Medium": 40, "Hard": 60}
            added_xp = difficulty_xp.get(p.difficulty, 30)
            
            current_user.xp += added_xp
            # recalculate level: level up every 1000 XP
            new_level = (current_user.xp // 1000) + 1
            if new_level > current_user.level:
                current_user.level = new_level
                
            # Increment coding score
            current_user.coding_score = min(100.0, current_user.coding_score + 1.5)
            
            # Add activity log
            activity = RecentActivity(
                user_id=current_user.id,
                type="coding",
                text=f"Solved coding challenge: {p.title}",
                xp=added_xp
            )
            db.add(activity)

    db.commit()
    db.refresh(current_user)
    
    return {
        "status": status_str,
        "passed_count": passed_cases,
        "total_count": total_cases,
        "xp_gained": added_xp,
        "user_xp": current_user.xp,
        "user_level": current_user.level,
        "test_results": [
            {"case": 1, "status": "Passed" if passed_cases >= 1 else "Failed", "input": "Case 1 input", "output": "Expected 1", "actual": "Expected 1" if passed_cases >= 1 else "Error output"},
            {"case": 2, "status": "Passed" if passed_cases >= 2 else "Failed", "input": "Case 2 input", "output": "Expected 2", "actual": "Expected 2" if passed_cases >= 2 else "Error output"},
            {"case": 3, "status": "Passed" if passed_cases >= 3 else "Failed", "input": "Case 3 input", "output": "Expected 3", "actual": "Expected 3" if passed_cases >= 3 else "Error output"}
        ]
    }
