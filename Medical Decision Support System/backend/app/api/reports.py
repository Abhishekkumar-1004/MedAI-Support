from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
import os
import shutil
from app.database import get_db
from app.models import models
from app.schemas import schemas

from app.utils import auth as auth_utils

router = APIRouter(prefix="/reports", tags=["reports"])

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

@router.post("/upload", response_model=schemas.MedicalReport)
async def upload_report(
    patient_id: int, 
    file: UploadFile = File(...), 
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    print(f"DEBUG: Upload request received for patient_id={patient_id}, file={file.filename}")
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    file_path = os.path.join(UPLOAD_DIR, f"{patient_id}_{file.filename}")
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    new_report = models.MedicalReport(
        patient_id=patient_id,
        file_path=file_path
    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    return new_report

@router.get("/list/{patient_id}", response_model=List[schemas.MedicalReport])
def list_reports(
    patient_id: int, 
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    return db.query(models.MedicalReport).filter(models.MedicalReport.patient_id == patient_id).all()
