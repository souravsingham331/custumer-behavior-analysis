from typing import List
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models import DataImport
from app.schemas import DataImportOut, CSVValidationReport
from app.services.etl_service import validate_csv, import_csv_data
from app.services.seeder_service import seed_database

router = APIRouter(prefix="/data", tags=["Data Ingestion & Import"])

@router.post("/validate", response_model=CSVValidationReport)
async def validate_dataset(file: UploadFile = File(...)):
    if not file.filename.endswith(('.csv', '.txt')):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")
    
    contents = await file.read()
    report = validate_csv(contents)
    return report

@router.post("/upload")
async def upload_dataset(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    if not file.filename.endswith(('.csv', '.txt')):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    contents = await file.read()
    result = import_csv_data(db, contents, file.filename)
    return result

@router.get("/imports", response_model=List[DataImportOut])
def get_import_history(db: Session = Depends(get_db)):
    return db.query(DataImport).order_by(DataImport.created_at.desc()).all()

@router.post("/seed-demo")
def trigger_demo_seed(db: Session = Depends(get_db)):
    result = seed_database(db, num_customers=250, force=True)
    return {"message": "Demo dataset generated successfully", "result": result}
