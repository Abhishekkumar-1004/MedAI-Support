from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import models
from app.schemas import schemas
from app.utils import auth as auth_utils
from app.models.enums import UserRole

router = APIRouter(prefix="/admin", tags=["admin"])

def get_current_admin(
    current_user_email: str = Depends(auth_utils.get_current_user_email),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(models.User.email == current_user_email).first()
    if not user or user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

@router.get("/stats")
def get_platform_stats(db: Session = Depends(get_db), current_admin: models.User = Depends(get_current_admin)):
    total_users = db.query(func.count(models.User.id)).scalar()
    total_patients = db.query(func.count(models.Patient.id)).scalar()
    total_doctors = db.query(func.count(models.Doctor.id)).scalar()
    total_reports = db.query(func.count(models.MedicalReport.id)).scalar()
    total_analyses = db.query(func.count(models.AIAnalysis.id)).scalar()
    
    return {
        "users": total_users,
        "patients": total_patients,
        "doctors": total_doctors,
        "reports": total_reports,
        "analyses": total_analyses
    }
