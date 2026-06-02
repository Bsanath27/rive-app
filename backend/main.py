from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import endpoints
from app.database import engine
from app.models import report
from app.core.celery_app import celery_app
celery = celery_app

# Create DB Tables
report.Base.metadata.create_all(bind=engine)

app = FastAPI(title="RIVE API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(endpoints.router, prefix="/api")

@app.get("/")
def root():
    return {"message": "RIVE Analysis Engine is Online"}
