from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Insight
from app.schemas import InsightOut
from app.services.insight_service import generate_business_insights

router = APIRouter(prefix="/insights", tags=["Business Insights"])

@router.get("", response_model=List[InsightOut])
def get_insights(db: Session = Depends(get_db)):
    insights = db.query(Insight).all()
    if not insights:
        generate_business_insights(db)
        insights = db.query(Insight).all()
    return insights

@router.post("/refresh", response_model=List[InsightOut])
def refresh_insights(db: Session = Depends(get_db)):
    generate_business_insights(db)
    return db.query(Insight).all()
