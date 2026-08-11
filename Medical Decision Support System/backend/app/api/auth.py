from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from app.database import get_db
from app.models import models
from app.schemas import schemas
from app.utils import auth as auth_utils
from app.models.enums import UserRole

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=schemas.User)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth_utils.get_password_hash(user.password)
    new_user = models.User(
        name=user.name,
        email=user.email,
        hashed_password=hashed_password,
        role=user.role
    )
    db.add(new_user)
    db.flush() # Ensure new_user.id is available without committing

    # If role is patient, create the patient profile
    if new_user.role == UserRole.PATIENT:
        new_patient = models.Patient(
            user_id=new_user.id,
            age=user.age or 0,
            gender=user.gender or "Not Specified",
            location_city=user.location_city
        )
        db.add(new_patient)
    
    # If role is doctor, create the doctor profile
    elif new_user.role == UserRole.DOCTOR:
        new_doctor = models.Doctor(
            user_id=new_user.id,
            specialty=user.specialty or "General Physician",
            experience_years=user.experience_years or 0,
            location_city=user.location_city or "Unknown"
        )
        db.add(new_doctor)

    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth_utils.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=auth_utils.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth_utils.create_access_token(
        data={"sub": user.email, "role": user.role}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=schemas.User)
def get_me(db: Session = Depends(get_db), current_user_email: str = Depends(auth_utils.get_current_user_email)):
    user = db.query(models.User).filter(models.User.email == current_user_email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
