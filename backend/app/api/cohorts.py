from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas import CohortAnalysisOut
from app.services.cohort_service import calculate_cohort_analysis

router = APIRouter(prefix="/cohorts", tags=["Cohorts"])

@router.get("", response_model=CohortAnalysisOut)
def get_cohort_analysis(db: Session = Depends(get_db)):
    return calculate_cohort_analysis(db)
