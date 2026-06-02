import asyncio
import os
from .core.celery_app import celery_app
from .services.analyzer import IntegrityAnalyzer
from .database import SessionLocal
from .models.report import Report
import json

@celery_app.task(bind=True)
def analyze_submission(self, pdf_path: str, repo_url: str):
    # This runs in the worker process
    analyzer = IntegrityAnalyzer()
    
    # Run async analysis in sync worker
    loop = asyncio.get_event_loop()
    if loop.is_closed():
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
    
    report_data = loop.run_until_complete(analyzer.analyze(pdf_path, repo_url))
    
    # Save to DB
    db = SessionLocal()
    try:
        db_report = Report(
            task_id=self.request.id,
            repo_url=repo_url,
            score=report_data["score"],
            risk_level=report_data["risk_level"],
            warnings=report_data["warnings"],
            breakdown=report_data["breakdown"]
        )
        db.add(db_report)
        db.commit()
    except Exception as e:
        print(f"Error saving report: {e}")
        db.rollback()
    finally:
        db.close()
        
    # Cleanup PDF
    if os.path.exists(pdf_path):
        os.remove(pdf_path)
        
    return report_data
