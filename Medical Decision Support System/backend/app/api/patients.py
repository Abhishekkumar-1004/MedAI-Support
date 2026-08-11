from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import models
from app.schemas import schemas

from app.utils import auth as auth_utils

router = APIRouter(prefix="/patients", tags=["patients"])

@router.post("/register", response_model=schemas.Patient)
def create_patient(
    patient: schemas.PatientCreate, 
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    user = db.query(models.User).filter(models.User.id == patient.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db_patient = models.Patient(
        user_id=patient.user_id,
        age=patient.age,
        gender=patient.gender,
        medical_history=patient.medical_history
    )
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient

@router.get("/me", response_model=schemas.Patient)
def get_patient_me(
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    user = db.query(models.User).filter(models.User.email == current_user_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    patient = db.query(models.Patient).filter(models.Patient.user_id == user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")
    return patient

@router.get("/{user_id}", response_model=schemas.Patient)
def get_patient_by_user(
    user_id: int, 
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    patient = db.query(models.Patient).filter(models.Patient.user_id == user_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")
    return patient

@router.put("/me", response_model=schemas.Patient)
def update_patient_profile(
    patient_update: schemas.PatientUpdate,
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    user = db.query(models.User).filter(models.User.email == current_user_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db_patient = db.query(models.Patient).filter(models.Patient.user_id == user.id).first()
    if not db_patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")
    
    update_data = patient_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_patient, key, value)
    
    db.commit()
    db.refresh(db_patient)
    return db_patient
