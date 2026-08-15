from typing import Optional, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas import ProductAnalyticsOut, ProductPerformanceOut, AssociationRuleOut
from app.services.basket_service import calculate_product_and_basket_analytics

router = APIRouter(prefix="/products", tags=["Products & Purchase Behavior"])

@router.get("", response_model=ProductAnalyticsOut)
def get_product_analytics(db: Session = Depends(get_db)):
    return calculate_product_and_basket_analytics(db)

@router.get("/top", response_model=List[ProductPerformanceOut])
def get_top_products(db: Session = Depends(get_db)):
    data = calculate_product_and_basket_analytics(db)
    return data.get("top_products", [])

@router.get("/associations", response_model=List[AssociationRuleOut])
def get_association_rules(db: Session = Depends(get_db)):
    data = calculate_product_and_basket_analytics(db)
    return data.get("association_rules", [])
