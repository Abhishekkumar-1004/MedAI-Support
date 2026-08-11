from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import models
from app.schemas import schemas
from app.utils import auth as auth_utils
from app.models.enums import UserRole

router = APIRouter(prefix="/doctors", tags=["doctors"])

@router.get("/me", response_model=schemas.Doctor)
def get_doctor_me(
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    user = db.query(models.User).filter(models.User.email == current_user_email).first()
    if not user or user.role != UserRole.DOCTOR:
        raise HTTPException(status_code=403, detail="Not a doctor profile")
    
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == user.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    return doctor

@router.put("/me", response_model=schemas.Doctor)
def update_doctor_profile(
    doctor_update: schemas.DoctorUpdate,
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    user = db.query(models.User).filter(models.User.email == current_user_email).first()
    if not user or user.role != UserRole.DOCTOR:
        raise HTTPException(status_code=403, detail="Not a doctor profile")
    
    db_doctor = db.query(models.Doctor).filter(models.Doctor.user_id == user.id).first()
    if not db_doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    
    update_data = doctor_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_doctor, key, value)
    
    db.commit()
    db.refresh(db_doctor)
    return db_doctor
