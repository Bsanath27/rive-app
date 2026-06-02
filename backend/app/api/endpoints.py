from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.report import Report
from ..tasks import analyze_submission
import shutil
import os
import uuid

router = APIRouter()

@router.post("/submit")
async def submit_analysis(
    file: UploadFile = File(...), 
    repo_url: str = Form(...)
):
    if not repo_url.startswith("http"):
         raise HTTPException(status_code=400, detail="Invalid GitHub URL")

    # Save PDF locally
    os.makedirs("uploads", exist_ok=True)
    file_location = f"uploads/{uuid.uuid4()}.pdf"
    with open(file_location, "wb+") as file_object:
        shutil.copyfileobj(file.file, file_object)
    
    # Trigger Celery Task
    task = analyze_submission.delay(file_location, repo_url)
    
    return {"task_id": task.id, "message": "Analysis started"}

@router.get("/status/{task_id}")
def get_status(task_id: str):
    from celery.result import AsyncResult
    from ..core.celery_app import celery_app
    
    task_result = AsyncResult(task_id, app=celery_app)
    result = {
        "task_id": task_id,
        "status": task_result.status,
    }
    if task_result.status == 'SUCCESS':
         result["report_id"] = task_id # Simplified mapping for now
    return result

@router.get("/report/{task_id}")
def get_report(task_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.task_id == task_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not generated yet or task ID invalid")
    return report
