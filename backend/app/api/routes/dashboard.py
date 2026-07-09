from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("")
def get_dashboard(current_user: User = Depends(get_current_user)):
    overall = round(
        (
            current_user.coding_score
            + current_user.aptitude_score
            + current_user.technical_score
            + current_user.resume_score
            + current_user.interview_score
        )
        / 5,
        1,
    )
    return {
        "user": {
            "name": current_user.name,
            "xp": current_user.xp,
            "level": current_user.level,
            "streak": current_user.streak,
        },
        "scores": {
            "overall": overall,
            "coding": current_user.coding_score,
            "aptitude": current_user.aptitude_score,
            "technical": current_user.technical_score,
            "resume": current_user.resume_score,
            "interview": current_user.interview_score,
        },
        "leaderboard_rank": 42,
        "today_targets": [
            {"id": 1, "task": "Solve 2 coding problems", "done": False},
            {"id": 2, "task": "Complete 5 aptitude questions", "done": False},
            {"id": 3, "task": "Review OS flashcards", "done": False},
            {"id": 4, "task": "Practice 1 HR question", "done": False},
        ],
        "recent_activity": [
            {"type": "coding", "text": "Solved Two Sum (Easy)", "xp": 10, "time": "2h ago"},
            {"type": "aptitude", "text": "Completed Quantitative quiz", "xp": 15, "time": "5h ago"},
            {"type": "badge", "text": "Earned 'First Session' badge", "xp": 50, "time": "1d ago"},
        ],
        "upcoming_interview": {
            "company": current_user.dream_company or "Google",
            "date": "2024-08-15",
            "days_left": 37,
        },
    }
