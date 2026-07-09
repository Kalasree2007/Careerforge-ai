import os
import json
import logging
from typing import List, Dict, Any, Generator
from groq import Groq
from app.core.config import settings

logger = logging.getLogger("ai_service")

class AIService:
    # Try these models in order — first available wins
    MODELS = [
        "llama-3.1-8b-instant",
        "llama-3.3-70b-versatile",
        "llama3-70b-8192",
        "mixtral-8x7b-32768",
        "gemma2-9b-it",
    ]

    def __init__(self):
        self.api_key = settings.GROQ_API_KEY or os.getenv("GROQ_API_KEY", "")
        self.client = None
        self.working_model = None

        if self.api_key and not self.api_key.startswith("your-") and len(self.api_key) > 20:
            try:
                self.client = Groq(api_key=self.api_key)
                logger.info("Groq client initialized successfully.")
            except Exception as e:
                logger.error(f"Groq init failed: {e}")
                self.client = None
        else:
            logger.warning("GROQ_API_KEY not set or is placeholder — using mock responses.")

    def _call_groq(self, messages: list, model: str, max_tokens: int = 2048) -> str:
        """Single Groq API call with specific model."""
        resp = self.client.chat.completions.create(
            messages=messages,
            model=model,
            temperature=0.7,
            max_tokens=max_tokens,
        )
        return resp.choices[0].message.content

    def get_completion(self, messages: List[Dict[str, str]], system_prompt: str = "") -> str:
        """Fetch completion from Groq, trying multiple models. Falls back to mock."""
        if system_prompt:
            messages = [{"role": "system", "content": system_prompt}] + messages

        if not self.client:
            return self._mock_completion(messages)

        # If we already found a working model, use it first
        models_to_try = (
            [self.working_model] + [m for m in self.MODELS if m != self.working_model]
            if self.working_model else self.MODELS
        )

        last_error = None
        for model in models_to_try:
            try:
                result = self._call_groq(messages, model)
                self.working_model = model  # cache the working model
                logger.info(f"Groq success with model: {model}")
                return result
            except Exception as e:
                last_error = e
                err_str = str(e).lower()
                # Only try next model on model-specific errors
                if any(x in err_str for x in ["model", "decommissioned", "not found", "404", "deprecated"]):
                    logger.warning(f"Model {model} unavailable: {e}. Trying next...")
                    continue
                # For rate limits, quota, auth errors — fall back immediately
                if any(x in err_str for x in ["rate", "limit", "quota", "auth", "401", "403", "429"]):
                    logger.error(f"Groq API auth/rate error: {e}")
                    break
                # For other errors, still try next model
                logger.warning(f"Groq error with {model}: {e}. Trying next...")

        logger.error(f"All Groq models failed. Last error: {last_error}")
        return self._mock_completion(messages)

    def generate_roadmap(self, params: Dict[str, Any]) -> Dict[str, Any]:
        """Generate personalized roadmap based on parameters."""
        prompt = (
            f"Generate a customized study roadmap. Output strict JSON with keys: "
            f"'daily_plan' (list of tasks), 'weekly_goals' (list of achievements), "
            f"'monthly_milestones' (milestones), 'recommended_topics' (list).\n"
            f"Parameters: Dream Company: {params.get('dream_company')}, "
            f"Current Skills: {params.get('skill_level')}, "
            f"Placement Timeline: {params.get('timeline')}, "
            f"Time per day: {params.get('hours')} hours, "
            f"Weak subjects: {params.get('weak_areas')}."
        )
        
        system = "You are an expert career placement coordinator. Respond in plain JSON conforming exactly to the requested Schema."
        result = self.get_completion([{"role": "user", "content": prompt}], system_prompt=system)
        
        try:
            # Clean response if markdown wrapper exists
            clean_res = result.strip()
            if clean_res.startswith("```json"):
                clean_res = clean_res[7:]
            if clean_res.endswith("```"):
                clean_res = clean_res[:-3]
            return json.loads(clean_res.strip())
        except Exception:
            # Clean fallback
            return self._mock_roadmap(params)

    def review_resume(self, resume_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze resume against ATS metrics."""
        prompt = f"Analyze the following resume and assess score: {json.dumps(resume_data)}"
        system = (
            "You are an ATS checker. Evaluate and respond in JSON with keys: "
            "'ats_score' (number 0-100), 'strengths' (list), 'weaknesses' (list), "
            "'missing_keywords' (list), 'grammar_tips' (list), 'improvements' (list), "
            "'optimized_summary' (string)."
        )
        result = self.get_completion([{"role": "user", "content": prompt}], system_prompt=system)
        try:
            clean_res = result.strip()
            if clean_res.startswith("```json"):
                clean_res = clean_res[7:]
            if clean_res.endswith("```"):
                clean_res = clean_res[:-3]
            return json.loads(clean_res.strip())
        except Exception:
            return self._mock_resume_review(resume_data)

    def evaluate_interview_response(self, question: str, response: str, history: List[Dict[str, str]]) -> Dict[str, Any]:
        """Verify mock interview answer."""
        prompt = f"Question: {question}\nCandidate Answer: {response}"
        system = (
            "You are a Mock Interview Coach. Evaluate the candidate's answer and respond in JSON: "
            "'rating' (1-10), 'communication_score' (1-100), 'technical_accuracy' (1-100), "
            "'grammar_comments' (string), 'sample_better_answer' (string), 'follow_up_question' (string)."
        )
        result = self.get_completion([{"role": "user", "content": prompt}], system_prompt=system)
        try:
            clean_res = result.strip()
            if clean_res.startswith("```json"):
                clean_res = clean_res[7:]
            if clean_res.endswith("```"):
                clean_res = clean_res[:-3]
            return json.loads(clean_res.strip())
        except Exception:
            return self._mock_interview_evaluation(question, response)

    def _mock_completion(self, messages: List[Dict[str, str]]) -> str:
        """Intelligent context-based responses for local/offline execution."""
        user_message = messages[-1]["content"].lower() if messages else ""
        
        if "two sum" in user_message or "coding problem" in user_message:
            return (
                "Here is some help from your **AI Coding Mentor**:\n\n"
                "### Approach\n"
                "To solve this problem optimally in $O(N)$ time, we can utilize a hash map (dictionary in Python). "
                "As we iterate through the list, we compute the complement `target - num`. "
                "If it exists in the hash map, we have found the matching indexes!\n\n"
                "### Code Snippet\n"
                "```python\n"
                "def solve(nums, target):\n"
                "    seen = {}\n"
                "    for i, num in enumerate(nums):\n"
                "        comp = target - num\n"
                "        if comp in seen:\n"
                "            return [seen[comp], i]\n"
                "        seen[num] = i\n"
                "    return []\n"
                "```\n"
                "### Complexity\n"
                "- **Time Complexity:** $O(N)$ - single pass search.\n"
                "- **Space Complexity:** $O(N)$ - hash map stores elements."
            )
        elif "dbms" in user_message or "database" in user_message:
            return (
                "Here is your **Technical Tutor** detail:\n\n"
                "### Normalization (1NF, 2NF, 3NF)\n"
                "Database normalization organizes fields and tables of a relational database to minimize redundancy and dependency.\n\n"
                "- **1NF (First Normal Form)**: Atomic values, no repeating groups.\n"
                "- **2NF (Second Normal Form)**: Meets 1NF, and removes partial dependencies (non-prime attributes must depend on the whole primary key).\n"
                "- **3NF (Third Normal Form)**: Meets 2NF, and removes transitive dependencies (non-prime attributes should not depend on other non-prime attributes)."
            )
        elif "aptitude" in user_message or "train" in user_message:
            return (
                "Here is an **Aptitude Trainer** response:\n\n"
                "### Shortcut Trick for Speed-Distance Problems\n"
                "Always remember to convert speed from km/hr to m/s by multiplying by $\\frac{5}{18}$:\n"
                "$$\\text{Speed (m/s)} = 60 \\times \\frac{5}{18} = \\frac{50}{3}\\text{ m/s}$$\n"
                "$$\\text{Length / Distance} = \\text{Speed} \\times \\text{Time} = \\frac{50}{3} \\times 9 = 150\\text{ meters}.$$"
            )
        else:
            return (
                "Hello! I am your **CareerForge AI Placement Assistant**.\n\n"
                "I can help you review your resume, practice coding problems, prepare for mock corporate interviews, "
                "and recommend customized roadmaps. Let me know what you'd like to work on today!\n\n"
                "- Try asking: 'Teach me about normal forms in DBMS'\n"
                "- Or: 'Check my resume and give recommendations'"
            )

    def _mock_roadmap(self, params: Dict[str, Any]) -> Dict[str, Any]:
        company = params.get("dream_company") or "Google"
        return {
            "daily_plan": [
                f"Solve 2 {company} Coding Problems on Arrays/Strings.",
                "Review Operating Systems questions on virtual memory.",
                "Practice 2 logical reasoning mock aptitude questions."
            ],
            "weekly_goals": [
                f"Build a structured understanding of {company} hiring procedures.",
                "Maintain a 7-day practice streak on CareerForge.",
                "Acquire 2 new skill badges."
            ],
            "monthly_milestones": [
                "Achieve overall placement readiness score > 85%.",
                f"Complete 2 Full {company} Mock Interview practice cycles.",
                "Build dynamic project portfolios indexed in resume templates."
            ],
            "recommended_topics": [
                "Dynamic Programming",
                "DBMS Transaction Management",
                "Behavioral STAR Interview Technique"
            ]
        }

    def _mock_resume_review(self, resume_data: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "ats_score": 83.5,
            "strengths": [
                "Clear educational credentials",
                "Includes multiple tech projects with explicit tech stacks",
                "Good contact information format"
            ],
            "weaknesses": [
                "Achievements lack quantifiable impact metrics (e.g. %, $)",
                "Projects sections lack cloud platform descriptors"
            ],
            "missing_keywords": [
                "Docker",
                "CI/CD Pipelines",
                "Agile Methodologies",
                "System Architecture"
            ],
            "grammar_tips": [
                "Make sure verbs are in the past tense for previous experiences (e.g. use 'Designed' instead of 'Design')"
            ],
            "improvements": [
                "Quantify project performance metrics: 'Optimized response latency by 20% using Redis'.",
                "Append certification identifiers with dates."
            ],
            "optimized_summary": "Aspiring software developer experienced in modern frameworks, database management, and responsive systems, with a strong foundation in algorithm design and placement ready technical competencies."
        }

    def _mock_interview_evaluation(self, question: str, response: str) -> Dict[str, Any]:
        return {
            "rating": 8,
            "communication_score": 85,
            "technical_accuracy": 90,
            "grammar_comments": "Sentence structure is clean and professional.",
            "sample_better_answer": (
                "A better structured answer would incorporate the STAR pattern: "
                "Describe the Situation first, then the Task, the Action taken, and finally the Result achieved."
            ),
            "follow_up_question": "Can you describe a specific technical challenge you faced while implementing your database indexing project?"
        }

ai_service = AIService()
