from fastapi import APIRouter, Depends, HTTPException, Query
from app.models import User, Project, ProjectTask, TaskSubmission, AppRole
from app.schemas import (
    ProjectOut, ProjectCreate, ProjectUpdate,
    ProjectTaskOut, ProjectTaskCreate, ProjectTaskUpdate,
    TaskSubmissionOut, TaskSubmissionCreate, TaskSubmissionUpdate
)
from app.auth_utils import get_current_user, require_role
from uuid import UUID
from typing import List, Optional
from datetime import datetime

from app.notify_utils import notify_all_users, notify_admins, broadcast_notification
from app.models import NotificationType

router = APIRouter()

# --- TYPE 1: Student Portfolio Projects ---

@router.get("/my", response_model=List[ProjectOut])
async def list_my_projects(user: User = Depends(get_current_user)):
    return await Project.find(Project.user_id == user.id).to_list()

@router.post("", response_model=ProjectOut)
async def create_project(
    data: ProjectCreate,
    user: User = Depends(get_current_user)
):
    project = Project(**data.model_dump(), user_id=user.id)
    await project.insert()
    return project

@router.put("/{project_id}", response_model=ProjectOut)
async def update_project(
    project_id: UUID,
    data: ProjectUpdate,
    user: User = Depends(get_current_user)
):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if project.user_id != user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(project, key, value)
    
    await project.save()
    return project

@router.delete("/{project_id}")
async def delete_project(
    project_id: UUID,
    user: User = Depends(get_current_user)
):
    project = await Project.find_one(Project.id == project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if project.user_id != user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    await project.delete()
    return {"status": "ok"}

# --- TYPE 2: Admin Assigned Tasks ---

@router.get("/tasks", response_model=List[ProjectTaskOut])
async def list_tasks(
    category: Optional[str] = Query(None),
    status: str = Query("published")
):
    query = ProjectTask.find(ProjectTask.status == status)
    if category:
        query = query.find(ProjectTask.category == category)
    return await query.to_list()

@router.post("/tasks", response_model=ProjectTaskOut)
async def create_task(
    data: ProjectTaskCreate,
    user: User = Depends(require_role(AppRole.admin))
):
    task = ProjectTask(**data.model_dump(), created_by=user.id)
    await task.insert()
    
    # Notify everyone about new task if published
    if task.status == "published":
        await notify_all_users(
            title="New Challenge Available!",
            message=f"A new {task.category} challenge '{task.title}' has been posted. Build your portfolio!",
            notif_type=NotificationType.workflow,
            action_url="/dashboard/projects"
        )
        
    return task

@router.put("/tasks/{task_id}", response_model=ProjectTaskOut)
async def update_task(
    task_id: UUID,
    data: ProjectTaskUpdate,
    user: User = Depends(require_role(AppRole.admin))
):
    task: Optional[ProjectTask] = await ProjectTask.find_one(ProjectTask.id == task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    old_status = task.status
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(task, key, value)
    
    await task.save()
    
    # Notify if status changed to published
    if task.status == "published" and old_status != "published":
        await notify_all_users(
            title="New Skills Challenge",
            message=f"'{task.title}' is now open for submissions. Show your skills!",
            notif_type=NotificationType.workflow,
            action_url="/dashboard/projects"
        )
        
    return task

@router.post("/tasks/{task_id}/submit", response_model=TaskSubmissionOut)
async def submit_task(
    task_id: UUID,
    data: TaskSubmissionCreate,
    user: User = Depends(get_current_user)
):
    task = await ProjectTask.find_one(ProjectTask.id == task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Check if already submitted
    existing = await TaskSubmission.find_one(
        TaskSubmission.task_id == task_id,
        TaskSubmission.user_id == user.id
    )
    if existing:
        raise HTTPException(status_code=400, detail="Already submitted this task")

    submission = TaskSubmission(
        **data.model_dump(),
        user_id=user.id,
        task_id=task_id
    )
    await submission.insert()
    
    # Notify Admin about new submission
    await notify_admins(
        title="New Task Submission",
        message=f"{user.email} submitted the task: {task.title}",
        notif_type=NotificationType.workflow,
        action_url=f"/dashboard/admin"
    )
    
    return submission

@router.get("/submissions/my", response_model=List[TaskSubmissionOut])
async def list_my_submissions(user: User = Depends(get_current_user)):
    submissions = await TaskSubmission.find(TaskSubmission.user_id == user.id).to_list()
    # Populate tasks
    for sub in submissions:
        sub.task = await ProjectTask.find_one(ProjectTask.id == sub.task_id)
    return submissions

@router.get("/tasks/{task_id}/submissions", response_model=List[TaskSubmissionOut])
async def list_task_submissions(
    task_id: UUID, 
    user: User = Depends(require_role(AppRole.admin, AppRole.hr))
):
    return await TaskSubmission.find(TaskSubmission.task_id == task_id).to_list()

@router.get("/submissions/all", response_model=List[TaskSubmissionOut])
async def list_all_submissions(
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["hr", "admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    submissions = await TaskSubmission.all().to_list()
    # Populate task and user info
    for sub in submissions:
        sub.task = await ProjectTask.find_one(ProjectTask.id == sub.task_id)
        sub.user = await User.find_one(User.id == sub.user_id)
    return submissions

@router.put("/submissions/{submission_id}/review", response_model=TaskSubmissionOut)
async def review_submission(
    submission_id: UUID,
    data: TaskSubmissionUpdate,
    user: User = Depends(require_role(AppRole.admin))
):
    sub: Optional[TaskSubmission] = await TaskSubmission.find_one(TaskSubmission.id == submission_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")
    
    task = await ProjectTask.find_one(ProjectTask.id == sub.task_id)
    old_status = sub.submission_status
    
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(sub, key, value)
    
    await sub.save()
    
    # Notify student about review
    if sub.submission_status != old_status:
        await broadcast_notification(
            user_id=sub.user_id,
            title="Task Review Updated",
            message=f"Your submission for '{task.title if task else 'Project'}' has been {sub.submission_status}.",
            notif_type=NotificationType.transactional,
            action_url="/dashboard/projects"
        )
        
    return sub
