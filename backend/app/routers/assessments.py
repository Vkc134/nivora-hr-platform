from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from uuid import UUID
from datetime import datetime
from app.models import User, AppRole, Application, Assessment, AssessmentSubmission
from app.models.assessment import AssessmentQuestion
from app.models.assessment_submission import AnswerItem, GradedAnswer
from app.auth_utils import require_role
from pydantic import BaseModel
import asyncio
import httpx

router = APIRouter()

# ─── Request / Response Schemas ──────────────────────────────────────────────

class AssessmentCreate(BaseModel):
    application_id: UUID
    title: str
    description: Optional[str] = None
    duration_minutes: int = 60

class TestCaseIn(BaseModel):
    input: str
    expected_output: str

class QuestionIn(BaseModel):
    text: str
    type: str = "open_ended"
    options: List[str] = []
    correct_answer: Optional[str] = None
    language: Optional[str] = "python"
    starter_code: Optional[str] = None
    test_cases: List[TestCaseIn] = []

class CompileRequest(BaseModel):
    language: str
    code: str
    stdin: Optional[str] = ""

class QuestionsPayload(BaseModel):
    questions: List[QuestionIn]

class SubmitPayload(BaseModel):
    answers: List[AnswerItem]

class ReviewPayload(BaseModel):
    hr_score: int
    hr_feedback: Optional[str] = None

class AssessmentOut(BaseModel):
    id: UUID
    application_id: UUID
    title: str
    description: Optional[str] = None
    duration_minutes: int
    questions: list = []
    status: str
    score: Optional[int] = None
    feedback: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# ─── Endpoints ───────────────────────────────────────────────────────────────

@router.post("/", response_model=AssessmentOut)
async def create_assessment(
    data: AssessmentCreate,
    current_user: User = Depends(require_role(AppRole.hr))
):
    """HR creates and assigns an assessment to a candidate application."""
    assessment = Assessment(
        application_id=data.application_id,
        title=data.title,
        description=data.description,
        duration_minutes=data.duration_minutes
    )
    await assessment.insert()
    return assessment


@router.get("/application/{application_id}", response_model=List[AssessmentOut])
async def get_assessments_for_application(
    application_id: UUID,
    current_user: User = Depends(require_role(AppRole.hr, AppRole.student, AppRole.jobseeker))
):
    """Get all assessments for a given application (HR or candidate)."""
    assessments = await Assessment.find(Assessment.application_id == application_id).to_list()
    return assessments


# ⚠️ IMPORTANT: /my MUST be registered BEFORE /{assessment_id}
# Otherwise FastAPI will try to parse "my" as a UUID and fail.
@router.get("/my", response_model=List[AssessmentOut])
async def get_my_assessments(
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    """Candidate gets all assessments linked to their applications."""
    user_apps = await Application.find(Application.user_id == current_user.id).to_list()
    app_ids = [app.id for app in user_apps]
    if not app_ids:
        return []
    assessments = await Assessment.find({"application_id": {"$in": app_ids}}).to_list()
    return assessments


@router.get("/{assessment_id}", response_model=AssessmentOut)
async def get_assessment(
    assessment_id: UUID,
    current_user: User = Depends(require_role(AppRole.hr, AppRole.student, AppRole.jobseeker))
):
    """Get a single assessment with its full questions list."""
    assessment = await Assessment.find_one(Assessment.id == assessment_id)
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")
    return assessment


@router.post("/{assessment_id}/questions")
async def add_questions(
    assessment_id: UUID,
    payload: QuestionsPayload,
    current_user: User = Depends(require_role(AppRole.hr))
):
    """HR adds (replaces) current questions on an assessment."""
    assessment = await Assessment.find_one(Assessment.id == assessment_id)
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    assessment.questions = [
        AssessmentQuestion(
            text=q.text,
            type=q.type,
            options=q.options,
            correct_answer=q.correct_answer,
            language=q.language,
            starter_code=q.starter_code,
            test_cases=[{"input": tc.input, "expected_output": tc.expected_output} for tc in q.test_cases]
        )
        for q in payload.questions
    ]
    await assessment.save()
    return {"message": "Questions saved", "count": len(assessment.questions)}


@router.post("/compile_code")
async def compile_code(
    payload: CompileRequest,
    current_user: User = Depends(require_role(AppRole.hr, AppRole.student, AppRole.jobseeker))
):
    """Secure proxy for code execution via Judge0 CE API."""
    JUDGE0_URL = "https://ce.judge0.com/submissions?base64_encoded=false&wait=true"
    # Judge0 language IDs
    language_ids = {
        "python": 71,      # Python 3
        "javascript": 63,  # Node.js
        "java": 62,        # Java (OpenJDK)
        "cpp": 54           # C++ (GCC)
    }
    
    lang_id = language_ids.get(payload.language.lower(), 71)
    
    judge0_payload = {
        "source_code": payload.code,
        "language_id": lang_id,
        "stdin": payload.stdin or "",
    }
    
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.post(JUDGE0_URL, json=judge0_payload, timeout=15.0)
            resp.raise_for_status()
            data = resp.json()
            return {
                "stdout": data.get("stdout", "") or "",
                "stderr": (data.get("stderr", "") or "") + (data.get("compile_output", "") or ""),
                "output": data.get("stdout", "") or "",
                "code": 0 if data.get("status", {}).get("id") == 3 else 1
            }
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Code execution failed: {str(e)}")


@router.post("/{assessment_id}/submit")
async def submit_assessment(
    assessment_id: UUID,
    payload: SubmitPayload,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    """Candidate submits answers. MCQ is auto-graded; open-ended is AI-graded."""
    assessment = await Assessment.find_one(Assessment.id == assessment_id)
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")
    if assessment.status != "assigned":
        raise HTTPException(status_code=400, detail="Assessment already submitted")

    question_map = {str(q.id): q for q in assessment.questions}
    graded_answers: List[GradedAnswer] = []
    total_score = 0

    from app.services.assessment_grader import grade_open_ended

    for answer in payload.answers:
        q_id_str = str(answer.question_id)
        question = question_map.get(q_id_str)
        if not question:
            continue

        graded = GradedAnswer(
            question_id=answer.question_id,
            question_text=question.text,
            answer_text=answer.answer_text,
            question_type=question.type,
        )

        if question.type == "mcq":
            is_correct = (answer.answer_text.strip().lower() == (question.correct_answer or "").strip().lower())
            graded.is_correct = is_correct
            graded.ai_score = 10 if is_correct else 0
            graded.ai_feedback = "Correct!" if is_correct else f"Correct answer: {question.correct_answer}"
            total_score += graded.ai_score
        elif question.type == "coding":
            # Auto-grade coding question using test cases
            test_cases = getattr(question, "test_cases", [])
            passed = 0
            total_tests = len(test_cases)
            if total_tests == 0:
                graded.ai_score = 10
                graded.ai_feedback = "No test cases provided, manual review needed."
                total_score += 10
            else:
                lang = getattr(question, "language", "python")
                lang_ids = {"python": 71, "javascript": 63, "java": 62, "cpp": 54}
                lang_id = lang_ids.get(lang, 71)
                JUDGE0_URL = "https://ce.judge0.com/submissions?base64_encoded=false&wait=true"
                
                async with httpx.AsyncClient() as client:
                    for tc in test_cases:
                        tc_in = tc.input if hasattr(tc, 'input') else tc.get('input', '')
                        tc_out = tc.expected_output if hasattr(tc, 'expected_output') else tc.get('expected_output', '')
                        j0_payload = {"source_code": answer.answer_text, "language_id": lang_id, "stdin": tc_in}
                        try:
                            resp = await client.post(JUDGE0_URL, json=j0_payload, timeout=15.0)
                            if resp.status_code == 200:
                                res_data = resp.json()
                                actual_out = (res_data.get("stdout", "") or "").strip()
                                if actual_out == tc_out.strip():
                                    passed += 1
                        except Exception:
                            pass # If isolated fail, count as fail
                
                percentage = passed / total_tests
                score = round(percentage * 10)
                graded.ai_score = score
                graded.tests_passed = passed
                graded.total_tests = total_tests
                graded.ai_feedback = f"Passed {passed}/{total_tests} test cases."
                total_score += score
        else:
            loop = asyncio.get_event_loop()
            result = await loop.run_in_executor(
                None, grade_open_ended, question.text, answer.answer_text
            )
            graded.ai_score = result["score"]
            graded.ai_feedback = result["feedback"]
            total_score += graded.ai_score

        graded_answers.append(graded)

    submission = AssessmentSubmission(
        assessment_id=assessment_id,
        user_id=current_user.id,
        answers=payload.answers,
        graded_answers=graded_answers,
        total_score=total_score,
        status="graded",
    )
    await submission.insert()

    assessment.status = "submitted"
    await assessment.save()

    return {"message": "Assessment submitted and graded", "total_score": total_score}


@router.get("/{assessment_id}/submission")
async def get_submission(
    assessment_id: UUID,
    current_user: User = Depends(require_role(AppRole.hr, AppRole.student, AppRole.jobseeker))
):
    """Get the submission for a given assessment."""
    submission = await AssessmentSubmission.find_one(
        AssessmentSubmission.assessment_id == assessment_id
    )
    if not submission:
        raise HTTPException(status_code=404, detail="No submission found for this assessment")
    return submission


@router.patch("/{assessment_id}/review")
async def review_assessment(
    assessment_id: UUID,
    payload: ReviewPayload,
    current_user: User = Depends(require_role(AppRole.hr))
):
    """HR finalises review: overrides score and adds feedback."""
    submission = await AssessmentSubmission.find_one(
        AssessmentSubmission.assessment_id == assessment_id
    )
    if not submission:
        raise HTTPException(status_code=404, detail="No submission found for this assessment")

    submission.hr_score = payload.hr_score
    submission.hr_feedback = payload.hr_feedback
    submission.status = "reviewed"
    await submission.save()

    assessment = await Assessment.find_one(Assessment.id == assessment_id)
    if assessment:
        assessment.status = "reviewed"
        assessment.score = payload.hr_score
        assessment.feedback = payload.hr_feedback
        await assessment.save()

    return {"message": "Assessment reviewed", "final_score": payload.hr_score}
