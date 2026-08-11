from app.database import engine, Base
from app.models.models import User, Patient, Doctor, MedicalReport, ReferredReport, ReportParameter, AIAnalysis, Notification

def init_db():
    Base.metadata.create_all(bind=engine)
    print("Database initialized and tables created.")

if __name__ == "__main__":
    init_db()
