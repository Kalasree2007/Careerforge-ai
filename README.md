# CareerForge AI 🚀

**AI-Powered Smart Placement Preparation Platform**

A full-stack web application built with React + FastAPI that helps students prepare for campus placements using AI-powered mentoring, mock interviews, coding practice, and personalized roadmaps.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS, Framer Motion |
| Backend | FastAPI, SQLAlchemy, SQLite |
| AI | Groq (Llama 3.1) |
| Auth | JWT (python-jose) + bcrypt |

---

## Features

- 💻 **Coding Practice** — 50+ DSA problems with AI mentor
- 📊 **Aptitude Training** — 5 topics, timed quizzes, AI trainer
- 🃏 **Technical Knowledge** — 10 subjects, flashcards, quiz, interview Qs
- 📄 **Resume Builder** — Live preview + ATS optimizer
- 🎤 **Mock Interviews** — AI evaluates every answer in real-time
- 🗺️ **Personalized Roadmap** — AI generates custom study plan
- 🏢 **Company Hub** — Google, Amazon, Microsoft, TCS and more
- 🏆 **Global Leaderboard** — Compete with students
- 📈 **Analytics** — Charts, heatmap, AI progress analyst
- 🤖 **AI Chat** — Floating chatbot powered by Groq on every page
- ⚡ **Daily Challenges** — Coding, Aptitude, Technical every day

---

## Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- A free Groq API key from [console.groq.com](https://console.groq.com)

### Backend

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env
# Then edit .env and add your GROQ_API_KEY

# Seed the database
python -m app.data.seed

# Start the server
uvicorn app.main:app --reload --port 8000
```

Backend runs at → http://localhost:8000  
API docs at → http://localhost:8000/docs

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at → http://localhost:5173 (or 5174 if port is busy)

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | SQLite path (default: `sqlite:///./careerforge.db`) |
| `SECRET_KEY` | JWT secret — change this in production |
| `GROQ_API_KEY` | Get free key at [console.groq.com](https://console.groq.com) |
| `CORS_ORIGINS` | Allowed frontend origins |

---

## Project Structure

```
careerforge-ai/
├── backend/
│   ├── app/
│   │   ├── api/routes/     # FastAPI route handlers
│   │   ├── core/           # Config, DB, security
│   │   ├── data/           # Seed data
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   └── services/       # AI service (Groq)
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/     # Reusable UI + layout
    │   ├── pages/          # All 17 pages
    │   ├── services/       # API client
    │   └── utils/          # Download helpers
    └── package.json
```
