from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas import CLVSummaryOut
from app.services.clv_service import calculate_clv

router = APIRouter(prefix="/clv", tags=["Customer Lifetime Value"])

@router.get("/summary", response_model=CLVSummaryOut)
def get_clv_summary(db: Session = Depends(get_db)):
    return calculate_clv(db)

@router.post("/recalculate")
def recalculate_clv(db: Session = Depends(get_db)):
    result = calculate_clv(db)
    return {"message": "CLV metrics recalculated successfully", "result": result}
