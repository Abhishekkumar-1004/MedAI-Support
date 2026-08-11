from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum

from app.models.enums import UserRole

class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: UserRole = UserRole.PATIENT

class UserCreate(UserBase):
    password: str
    age: Optional[int] = None
    gender: Optional[str] = None
    location_city: Optional[str] = None
    specialty: Optional[str] = None
    experience_years: Optional[int] = None

class User(UserBase):
    id: int
    created_at: datetime
    patients: Optional['Patient'] = None
    doctor_profile: Optional['Doctor'] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class PatientBase(BaseModel):
    age: int
    gender: str
    medical_history: Optional[str] = None
    location_city: Optional[str] = None

class PatientCreate(PatientBase):
    user_id: int

class Patient(PatientBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

class DoctorBase(BaseModel):
    specialty: str
    experience_years: int
    location_city: str
    clinic_address: Optional[str] = None

class DoctorCreate(DoctorBase):
    user_id: int

class Doctor(DoctorBase):
    id: int
    user_id: int
    user_name: Optional[str] = None

    class Config:
        from_attributes = True

class ReferredReportBase(BaseModel):
    report_id: int
    doctor_id: int
    notes: Optional[str] = None

class ReferredReport(ReferredReportBase):
    id: int
    referral_date: datetime

    class Config:
        from_attributes = True

class MedicalReportBase(BaseModel):
    patient_id: int
    file_path: str

class MedicalReport(MedicalReportBase):
    id: int
    upload_date: datetime

    class Config:
        from_attributes = True

class ReportParameterBase(BaseModel):
    parameter_name: str
    value: float
    unit: str
    normal_range: str
    status: str

class ReportParameter(ReportParameterBase):
    id: int
    report_id: int

    class Config:
        from_attributes = True

class AIAnalysisBase(BaseModel):
    doctor_explanation: Optional[str] = None
    patient_explanation: Optional[str] = None
    differential_diagnosis: Optional[str] = None
    recommended_specialty: Optional[str] = None
    lifestyle_playbook: Optional[str] = None
    confidence_score: Optional[float] = 0.0

class AIAnalysis(AIAnalysisBase):
    id: int
    report_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class PatientUpdate(BaseModel):
    age: Optional[int] = None
    gender: Optional[str] = None
    medical_history: Optional[str] = None
    location_city: Optional[str] = None

class DoctorUpdate(BaseModel):
    specialty: Optional[str] = None
    experience_years: Optional[int] = None
    location_city: Optional[str] = None
    clinic_address: Optional[str] = None

class NotificationBase(BaseModel):
    message: str

class NotificationCreate(NotificationBase):
    user_id: int

class Notification(NotificationBase):
    id: int
    user_id: int
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True
