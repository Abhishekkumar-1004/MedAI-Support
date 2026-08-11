from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Float, Text, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.models.enums import UserRole
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(SQLEnum(UserRole), default=UserRole.PATIENT)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    patients = relationship("Patient", back_populates="user", uselist=False)
    doctor_profile = relationship("Doctor", back_populates="user", uselist=False)

class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    age = Column(Integer)
    gender = Column(String)
    medical_history = Column(Text, nullable=True)
    location_city = Column(String, nullable=True)
    
    user = relationship("User", back_populates="patients")
    reports = relationship("MedicalReport", back_populates="patient")

class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    specialty = Column(String)
    experience_years = Column(Integer)
    location_city = Column(String)
    clinic_address = Column(Text, nullable=True)
    
    user = relationship("User", back_populates="doctor_profile")
    referred_reports = relationship("ReferredReport", back_populates="doctor")

    @property
    def user_name(self):
        return self.user.name if self.user else None

class ReferredReport(Base):
    __tablename__ = "referred_reports"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"))
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    referral_date = Column(DateTime(timezone=True), server_default=func.now())
    notes = Column(Text, nullable=True)

    doctor = relationship("Doctor", back_populates="referred_reports")
    report = relationship("MedicalReport")

class MedicalReport(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    file_path = Column(String)
    upload_date = Column(DateTime(timezone=True), server_default=func.now())

    patient = relationship("Patient", back_populates="reports")
    parameters = relationship("ReportParameter", back_populates="report")
    analysis = relationship("AIAnalysis", back_populates="report", uselist=False)

class ReportParameter(Base):
    __tablename__ = "report_parameters"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"))
    parameter_name = Column(String)
    value = Column(Float)
    unit = Column(String)
    normal_range = Column(String)
    status = Column(String) # Normal, High, Low

    report = relationship("MedicalReport", back_populates="parameters")

class AIAnalysis(Base):
    __tablename__ = "ai_analysis"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"))
    doctor_explanation = Column(Text)
    patient_explanation = Column(Text)
    differential_diagnosis = Column(Text, nullable=True)
    recommended_specialty = Column(String, nullable=True)
    lifestyle_playbook = Column(Text, nullable=True)
    confidence_score = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    report = relationship("MedicalReport", back_populates="analysis")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    message = Column(Text)
    is_read = Column(Integer, default=0) # 0 for False, 1 for True for SQLite compat if needed, but SQLEnum/Boolean usually fine.
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="notifications")

# Update User model to include notifications relationship
User.notifications = relationship("Notification", back_populates="user")
