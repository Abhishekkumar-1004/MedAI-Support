import sys
import os
# Add the current directory and backend directory to sys.path
sys.path.append(os.getcwd())

from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base
from app.models import models
from app.schemas import schemas
from app.api.auth import register
from app.models.enums import UserRole
import traceback

def debug_register():
    db = SessionLocal()
    try:
        user_in = schemas.UserCreate(
            name="Debug User",
            email="debug@example.com",
            password="password",
            role=UserRole.PATIENT,
            age=25,
            location_city="Debug City"
        )
        print(f"Attempting to register: {user_in.email}")
        
        # Manually delete existing user if any
        existing = db.query(models.User).filter(models.User.email == user_in.email).first()
        if existing:
            print("Deleting existing debug user...")
            db.delete(existing)
            db.commit()
            
        res = register(user_in, db)
        print(f"Registration successful: {res.email}")
    except Exception as e:
        print("Registration FAILED with exception. See traceback.log")
        with open("traceback.log", "w", encoding="utf-8") as f:
            f.write(traceback.format_exc())
    finally:
        db.close()

if __name__ == "__main__":
    debug_register()
