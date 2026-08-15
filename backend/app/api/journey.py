from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas import JourneyFunnelOut
from app.services.journey_service import calculate_journey_funnel

router = APIRouter(prefix="/journey", tags=["Customer Journey"])

@router.get("/funnel", response_model=JourneyFunnelOut)
def get_funnel(
    channel: Optional[str] = None,
    country: Optional[str] = None,
    segment: Optional[str] = None,
    db: Session = Depends(get_db)
):
    return calculate_journey_funnel(db, channel=channel, country=country, segment=segment)
