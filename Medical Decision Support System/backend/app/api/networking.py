from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from app.database import get_db
from app.models import models
from app.schemas import schemas
from app.utils import auth as auth_utils
from app.models.enums import UserRole

router = APIRouter(prefix="/networking", tags=["networking"])

@router.get("/specialists", response_model=List[schemas.Doctor])
def get_specialists(
    specialty: Optional[str] = None, 
    city: Optional[str] = None, 
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    # 1. Get current user and their profile to find default city if none provided
    user = db.query(models.User).filter(models.User.email == current_user_email).first()
    user_city = city
    
    if not user_city and user:
        patient_profile = db.query(models.Patient).filter(models.Patient.user_id == user.id).first()
        if patient_profile:
            user_city = patient_profile.location_city

    # 2. Base query
    query = db.query(models.Doctor).options(joinedload(models.Doctor.user))
    if specialty:
        query = query.filter(models.Doctor.specialty.ilike(f"%{specialty}%"))
    
    doctors = query.all()

    # 3. Sort by proximity (same city first)
    if user_city:
        doctors.sort(key=lambda d: 0 if d.location_city == user_city else 1)
    
    return doctors

@router.get("/suggested-for-report/{report_id}", response_model=List[schemas.Doctor])
def suggest_specialists_for_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    # 1. Get Analysis for keyword matching
    analysis = db.query(models.AIAnalysis).filter(models.AIAnalysis.report_id == report_id).first()
    if not analysis:
        # Fallback to general list if no analysis exists yet
        return get_specialists(db=db, current_user_email=current_user_email)

    # 2. Extract suggested specialty from AI Analysis
    suggested_specialty = analysis.recommended_specialty if analysis else None
    
    # If AI didn't provide one, default to General Physician
    if not suggested_specialty:
        suggested_specialty = "General Physician"
            
    return get_specialists(specialty=suggested_specialty, db=db, current_user_email=current_user_email)

@router.post("/refer", response_model=schemas.ReferredReport)
def refer_report(
    referral: schemas.ReferredReportBase, 
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    # Verify report ownership or access (Optional for now, assuming valid report_id)
    report = db.query(models.MedicalReport).filter(models.MedicalReport.id == referral.report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    doctor = db.query(models.Doctor).filter(models.Doctor.id == referral.doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    patient_user = db.query(models.User).filter(models.User.email == current_user_email).first()
        
    db_referral = models.ReferredReport(
        report_id=referral.report_id,
        doctor_id=referral.doctor_id,
        notes=referral.notes
    )
    db.add(db_referral)
    
    # Create notification for the doctor
    notification = models.Notification(
        user_id=doctor.user_id,
        message=f"New report referred by {patient_user.name if patient_user else 'a patient'}."
    )
    db.add(notification)
    
    db.commit()
    db.refresh(db_referral)
    return db_referral

@router.get("/referred-cases", response_model=List[schemas.ReferredReport])
def get_referred_cases(
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    user = db.query(models.User).filter(models.User.email == current_user_email).first()
    if not user or user.role != UserRole.DOCTOR:
        raise HTTPException(status_code=403, detail="Only doctors can access referred cases")
    
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == user.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
        
    return db.query(models.ReferredReport).filter(models.ReferredReport.doctor_id == doctor.id).all()

@router.get("/notifications", response_model=List[schemas.Notification])
def get_notifications(
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    user = db.query(models.User).filter(models.User.email == current_user_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return db.query(models.Notification).filter(models.Notification.user_id == user.id).order_by(models.Notification.created_at.desc()).all()

@router.patch("/notifications/{notification_id}/read", response_model=schemas.Notification)
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user_email: str = Depends(auth_utils.get_current_user_email)
):
    user = db.query(models.User).filter(models.User.email == current_user_email).first()
    notification = db.query(models.Notification).filter(models.Notification.id == notification_id, models.Notification.user_id == user.id).first()
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    notification.is_read = 1 # Mark as read
    db.commit()
    db.refresh(notification)
    return notification
