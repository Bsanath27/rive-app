from sqlalchemy import Column, Integer, String, JSON, DateTime, Float
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(String, unique=True, index=True)
    repo_url = Column(String)
    score = Column(Float)
    risk_level = Column(String)
    warnings = Column(JSON)
    breakdown = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)
