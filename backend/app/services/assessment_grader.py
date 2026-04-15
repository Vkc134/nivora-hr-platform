"""
AI grading service for open-ended assessment answers.
Uses the same OpenRouter pattern as the resume optimizer AI engine.
"""
import os
import json
import requests
from typing import Dict, Any

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

GRADING_PROMPT = """
You are an expert technical interviewer and assessor. Grade the following candidate answer to a question.

Question: {question}

Candidate's Answer: {answer}

Evaluate the answer and return a JSON object with ONLY these two fields:
{{
  "score": <integer 0-10>,
  "feedback": "<1-2 sentence constructive feedback explaining the score>"
}}

Scoring guide:
- 9-10: Excellent, complete, insightful answer
- 7-8: Good answer with minor gaps
- 5-6: Adequate but missing key points
- 3-4: Partial understanding shown
- 0-2: Incorrect or irrelevant answer

Return ONLY valid JSON. No other text.
"""

def grade_open_ended(question: str, answer: str) -> Dict[str, Any]:
    """Grade a single open-ended answer using AI. Returns score (0-10) and feedback."""
    api_key = os.getenv("OPENROUTER_API_KEY", "")
    if not api_key:
        return {"score": 0, "feedback": "AI grading unavailable: API key not configured."}

    prompt = GRADING_PROMPT.format(question=question, answer=answer)

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://careercompass.ai",
        "X-Title": "Nexzibyte"
    }

    payload = {
        "model": "stepfun/step-3.5-flash:free",
        "messages": [{"role": "user", "content": prompt}]
    }

    try:
        response = requests.post(OPENROUTER_URL, headers=headers, json=payload, timeout=30)
        if response.status_code != 200:
            return {"score": 0, "feedback": f"AI grading error: HTTP {response.status_code}"}

        data = response.json()
        content_str = data["choices"][0]["message"]["content"].strip()

        # Strip markdown code fences if present
        if "```json" in content_str:
            content_str = content_str.split("```json")[1].split("```")[0].strip()
        elif "```" in content_str:
            content_str = content_str.split("```")[1].split("```")[0].strip()

        result = json.loads(content_str)
        return {
            "score": max(0, min(10, int(result.get("score", 0)))),
            "feedback": result.get("feedback", "No feedback provided.")
        }
    except Exception as e:
        print(f"[AssessmentGrader] Error: {e}")
        return {"score": 0, "feedback": f"Grading failed: {str(e)}"}
