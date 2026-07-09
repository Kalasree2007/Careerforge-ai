from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import Base, engine
from app.api.routes import auth, dashboard, coding, aptitude, technical, resume, interview, ai, leaderboard, analytics, extras

# Create all tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CareerForge AI API",
    description="AI-Powered Smart Placement Preparation Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(coding.router, prefix="/api")
app.include_router(aptitude.router, prefix="/api")
app.include_router(technical.router, prefix="/api")
app.include_router(resume.router, prefix="/api")
app.include_router(interview.router, prefix="/api")
app.include_router(ai.router, prefix="/api")
app.include_router(leaderboard.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(extras.router, prefix="/api")


@app.get("/")
def root():
    return {"message": "CareerForge AI API is running", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}
