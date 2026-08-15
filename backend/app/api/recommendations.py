from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import Recommendation
from app.schemas import RecommendationOut
from app.services.recommendation_service import generate_recommendations

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])

@router.get("", response_model=List[RecommendationOut])
def get_recommendations(db: Session = Depends(get_db)):
    recs = db.query(Recommendation).all()
    if not recs:
        generate_recommendations(db)
        recs = db.query(Recommendation).all()
    return recs

@router.post("/refresh", response_model=List[RecommendationOut])
def refresh_recommendations(db: Session = Depends(get_db)):
    generate_recommendations(db)
    return db.query(Recommendation).all()
